/* ==========================================================================
   InAmigos Foundation - Client-Side JavaScript
   Scroll animations, interactive stats counters, form actions, and nav systems
   ========================================================================== */

// Initialize Theme immediately to prevent visual layout flashes
const savedTheme = localStorage.getItem('theme') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       Theme Toggle System (Dark / Light Mode)
       ========================================================================== */
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
        });
    }

    /* ==========================================================================
       1. Mobile Navigation & Toggle Systems
       ========================================================================== */
    const navToggleBtn = document.getElementById('nav-toggle-btn');
    const navMenuLinks = document.getElementById('nav-menu-links');
    const header = document.querySelector('.header');
    const navLinks = document.querySelectorAll('.nav-link');

    // Toggle menu
    if (navToggleBtn && navMenuLinks) {
        navToggleBtn.addEventListener('click', () => {
            navToggleBtn.classList.toggle('open');
            navMenuLinks.classList.toggle('open');
        });
    }

    // Close menu when a link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navToggleBtn && navMenuLinks) {
                navToggleBtn.classList.remove('open');
                navMenuLinks.classList.remove('open');
            }
        });
    });

    // Sticky Header Scroll Transition
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        // Active Nav Link highlighting on scroll
        highlightNavLinkOnScroll();
    });

    // Highlight current section link
    const sections = document.querySelectorAll('section[id]');
    
    function highlightNavLinkOnScroll() {
        const scrollY = window.pageYOffset;
        
        sections.forEach(current => {
            const sectionHeight = current.offsetHeight;
            const sectionTop = current.offsetTop - 180;
            const sectionId = current.getAttribute('id');
            
            const matchingLink = document.querySelector(`.nav-list a[href*=${sectionId}]`);
            if (!matchingLink) return;

            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                navLinks.forEach(link => link.classList.remove('active'));
                matchingLink.classList.add('active');
            }
        });
    }

    /* ==========================================================================
       2. Scroll Reveal Animations (Intersection Observer)
       ========================================================================== */
    const revealElements = document.querySelectorAll('.scroll-reveal');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Unobserve after showing so it stays visible
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px' // Trigger slightly before fully entering
    });

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });

    /* ==========================================================================
       3. Dynamic Numeric Counters Animation
       ========================================================================== */
    const statNumbers = document.querySelectorAll('.stat-number');
    let countersAnimated = false;

    function animateCounters() {
        if (countersAnimated) return;
        countersAnimated = true;

        statNumbers.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-target'), 10);
            const duration = 1800; // Total duration in ms
            const stepTime = 30; // ms per update
            const totalSteps = duration / stepTime;
            const stepValue = target / totalSteps;
            
            let current = 0;
            let step = 0;

            const interval = setInterval(() => {
                step++;
                current += stepValue;
                
                if (step >= totalSteps) {
                    counter.textContent = target;
                    clearInterval(interval);
                } else {
                    counter.textContent = Math.floor(current);
                }
            }, stepTime);
        });
    }

    // Observer to fire counters only when statistics are scrolled into view
    const statsSection = document.querySelector('.stats-section');
    if (statsSection) {
        const statsObserver = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) {
                animateCounters();
            }
        }, { threshold: 0.3 });

        statsObserver.observe(statsSection);
    }

    /* ==========================================================================
       4. Volunteer Glassmorphic Form Actions
       ========================================================================== */
    const signupForm = document.getElementById('signup-form');
    const formFeedback = document.getElementById('form-feedback');
    const submitBtn = document.getElementById('form-submit-btn');

    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Prevent standard page reload

            // Basic validation check
            const fullname = document.getElementById('fullname').value.trim();
            const email = document.getElementById('email').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const interest = document.getElementById('interest').value;
            const message = document.getElementById('message').value.trim();

            if (!fullname || !email || !phone || !interest) {
                alert('Please fill out all required fields.');
                return;
            }

            // Set dynamic button loading state
            submitBtn.classList.add('loading');
            submitBtn.setAttribute('disabled', 'true');

            // Simulate NGO API request / database submission delay
            setTimeout(() => {
                // Successful submission emulation
                signupForm.reset();
                submitBtn.classList.remove('loading');
                submitBtn.removeAttribute('disabled');
                
                // Hide form, show gorgeous success feedback card
                signupForm.classList.add('hidden');
                
                // Extra visual flare: Change main card text
                const cardHeader = signupForm.parentElement.querySelector('h3');
                const cardText = signupForm.parentElement.querySelector('p');
                if (cardHeader) cardHeader.classList.add('hidden');
                if (cardText) cardText.classList.add('hidden');
                
                formFeedback.classList.remove('hidden');
                formFeedback.classList.add('scroll-reveal', 'active');

                // Print to console for verification / local demonstration
                console.log('%c--- InAmigos Volunteer Signup Captured ---', 'color: #00E676; font-weight: bold;');
                console.log('Name:', fullname);
                console.log('Email:', email);
                console.log('WhatsApp Phone:', phone);
                console.log('Project Selected:', interest);
                console.log('Motivation Message:', message);
                console.log('-----------------------------------------');

            }, 1800);
        });
    }

    /* ==========================================================================
       5. Hero Section Sliding Carousel/Slideshow
       ========================================================================== */
    const slides = document.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('.slider-dot');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');
    
    if (slides.length > 0) {
        let currentSlide = 0;
        const slideIntervalTime = 3800; // Time in ms per slide
        let slideTimer = setInterval(nextSlide, slideIntervalTime);
        
        function goToSlide(index) {
            // Remove active classes
            slides[currentSlide].classList.remove('active');
            dots[currentSlide].classList.remove('active');
            
            // Set new index
            currentSlide = (index + slides.length) % slides.length;
            
            // Add active classes
            slides[currentSlide].classList.add('active');
            dots[currentSlide].classList.add('active');
        }
        
        function nextSlide() {
            goToSlide(currentSlide + 1);
        }
        
        function prevSlide() {
            goToSlide(currentSlide - 1);
        }
        
        function resetTimer() {
            clearInterval(slideTimer);
            slideTimer = setInterval(nextSlide, slideIntervalTime);
        }
        
        // Navigation Buttons Listeners
        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                nextSlide();
                resetTimer();
            });
        }
        
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                prevSlide();
                resetTimer();
            });
        }
        
        // Dots Indicator Listeners
        dots.forEach(dot => {
            dot.addEventListener('click', (e) => {
                const targetIndex = parseInt(e.target.getAttribute('data-index'), 10);
                goToSlide(targetIndex);
                resetTimer();
            });
        });
    }

    /* ==========================================================================
       6. Dynamic Impact & Donation Calculator Logic
       ========================================================================== */
    const modeDonationBtn = document.getElementById('mode-donation');
    const modeHoursBtn = document.getElementById('mode-hours');
    const calcSliderLabel = document.getElementById('calc-slider-label');
    const calcSliderValue = document.getElementById('calc-slider-value');
    const calcRange = document.getElementById('calc-range');
    const calcMinLabel = document.getElementById('calc-min');
    const calcMaxLabel = document.getElementById('calc-max');

    // Result Nodes
    const resultMeals = document.getElementById('result-meals');
    const resultStudents = document.getElementById('result-students');
    const resultAnimals = document.getElementById('result-animals');
    const resultWomen = document.getElementById('result-women');

    // Label Nodes for specific result cards
    const cardLabels = {
        meals: resultMeals ? resultMeals.nextElementSibling : null,
        students: resultStudents ? resultStudents.nextElementSibling : null,
        animals: resultAnimals ? resultAnimals.nextElementSibling : null,
        women: resultWomen ? resultWomen.nextElementSibling : null
    };

    let calculatorMode = 'donation'; // default mode

    function updateCalculator() {
        if (!calcRange) return;
        const val = parseInt(calcRange.value, 10);

        if (calculatorMode === 'donation') {
            if (calcSliderLabel) calcSliderLabel.textContent = "Donation Amount:";
            if (calcSliderValue) calcSliderValue.textContent = `₹${val.toLocaleString('en-IN')}`;
            if (calcMinLabel) calcMinLabel.textContent = "₹200";
            if (calcMaxLabel) calcMaxLabel.textContent = "₹10,000";

            // Math model for Donations
            if (resultMeals) resultMeals.textContent = Math.floor(val / 40);
            if (resultStudents) resultStudents.textContent = Math.floor(val / 300);
            if (resultAnimals) resultAnimals.textContent = Math.floor(val / 100);
            if (resultWomen) resultWomen.textContent = Math.floor(val / 500);

            // Labels update
            if (cardLabels.meals) cardLabels.meals.textContent = "Nutritious Meals Served";
            if (cardLabels.students) cardLabels.students.textContent = "Kids' Educational Kits Funded";
            if (cardLabels.animals) cardLabels.animals.textContent = "Stray Animal Care Support";
            if (cardLabels.women) cardLabels.women.textContent = "Vocational Skill Kits Funded";
        } else {
            if (calcSliderLabel) calcSliderLabel.textContent = "Weekly Volunteer Time:";
            if (calcSliderValue) calcSliderValue.textContent = `${val} hours/week`;
            if (calcMinLabel) calcMinLabel.textContent = "2 hours";
            if (calcMaxLabel) calcMaxLabel.textContent = "40 hours";

            // Math model for Volunteering Hours
            if (resultMeals) resultMeals.textContent = Math.floor(val * 2);
            if (resultStudents) resultStudents.textContent = Math.max(1, Math.floor(val / 2));
            if (resultAnimals) resultAnimals.textContent = Math.floor(val * 3);
            if (resultWomen) resultWomen.textContent = `${Math.min(100, Math.floor(val * 2.5))}%`;

            // Labels update
            if (cardLabels.meals) cardLabels.meals.textContent = "Underprivileged Kids Guided";
            if (cardLabels.students) cardLabels.students.textContent = "Saplings Planted & Cared";
            if (cardLabels.animals) cardLabels.animals.textContent = "Street Strays Maintained";
            if (cardLabels.women) cardLabels.women.textContent = "Internship Progress Achieved";
        }
    }

    if (calcRange) {
        calcRange.addEventListener('input', updateCalculator);
    }

    if (modeDonationBtn && modeHoursBtn) {
        modeDonationBtn.addEventListener('click', () => {
            if (calculatorMode === 'donation') return;
            calculatorMode = 'donation';
            modeDonationBtn.classList.add('active');
            modeHoursBtn.classList.remove('active');

            // Reset Slider to comfortable donation ranges
            if (calcRange) {
                calcRange.min = "200";
                calcRange.max = "10000";
                calcRange.step = "100";
                calcRange.value = "2000";
            }

            updateCalculator();
        });

        modeHoursBtn.addEventListener('click', () => {
            if (calculatorMode === 'hours') return;
            calculatorMode = 'hours';
            modeHoursBtn.classList.add('active');
            modeDonationBtn.classList.remove('active');

            // Reset Slider to volunteer hourly ranges
            if (calcRange) {
                calcRange.min = "2";
                calcRange.max = "40";
                calcRange.step = "1";
                calcRange.value = "10";
            }

            updateCalculator();
        });
    }

    /* ==========================================================================
       7. "Find Your Cause Match" Quiz Logic
       ========================================================================== */
    const quizChoices = document.querySelectorAll('.quiz-choice-btn');
    const quizProgress = document.getElementById('quiz-progress');
    const outcomeApplyBtn = document.getElementById('outcome-apply-btn');
    const outcomeResetBtn = document.getElementById('outcome-reset-btn');

    let currentStep = 0;
    const userQuizAnswers = {
        passion: '',
        skill: '',
        commitment: ''
    };

    // Project outcomes database mapping
    const outcomesDatabase = {
        seva: {
            title: "Project Seva",
            tagline: "Helping those in need with food, clothes, and essentials 🍚👚",
            desc: "Your passion for humanitarian support and distribution fieldwork makes you a stellar candidate for our Seva campaigns. You will coordinate distribution drives, gather essentials, and directly supply warm meals to marginalized communities."
        },
        bachpanshala: {
            title: "Project Bachpanshala",
            tagline: "Providing education and care to underprivileged children 📚",
            desc: "With a strong heart for education and mentoring, you belong in our Bachpanshala outdoor schools. You will teach core subjects, guide creative arts activities, and organize healthy snack distributions for street kids."
        },
        jeev: {
            title: "Project Jeev",
            tagline: "Supporting and rescuing animals with care and love 😇",
            desc: "Your devotion to animal rescue matches perfectly with Project Jeev. You will assist in daily feeding drives for stray dogs/cats, support animal rescue logistics, and coordinate community awareness drives on compassionate coexistence."
        },
        udaan: {
            title: "Project Udaan",
            tagline: "Empowering women with skills and opportunities 🎓💫",
            desc: "Your interest in structural social change and career skill-building aligns wonderfully with Project Udaan. You will help manage sewing/digital literacy training classes and connect trained local women with income opportunities."
        },
        prakriti: {
            title: "Project Prakriti",
            tagline: "Protecting the environment through clean-up drives and plantation 🌍✨",
            desc: "Your enthusiasm for climate welfare makes you an ideal fit for Project Prakriti. You will plant saplings, lead park plastic cleanup campaigns, and manage online awareness content to promote circular economy habits."
        },
        vikas: {
            title: "Project Vikas",
            tagline: "Helping youth grow through internships and skill-building ✨",
            desc: "Your interest in management, leadership, and structured digital communication marks you out for Project Vikas. You will help coordinate our network of interns, support HR activities, or direct virtual outreach campaigns."
        }
    };

    function showQuizStep(stepIndex) {
        // Hide all steps
        const steps = document.querySelectorAll('.quiz-step');
        steps.forEach(step => {
            step.classList.remove('active');
            step.style.display = 'none';
        });

        let targetStepNode;
        if (stepIndex === 'loading') {
            targetStepNode = document.getElementById('quiz-loading');
            if (quizProgress) quizProgress.style.width = '90%';
        } else if (stepIndex === 'outcome') {
            targetStepNode = document.getElementById('quiz-outcome');
            if (quizProgress) quizProgress.style.width = '100%';
        } else {
            targetStepNode = document.getElementById(`step-${stepIndex}`);
            // Update progress bar percentage (Steps 0, 1, 2 map to 33%, 66%, 100%)
            if (quizProgress) quizProgress.style.width = `${((stepIndex + 1) / 3) * 100}%`;
        }

        if (targetStepNode) {
            targetStepNode.style.display = 'flex';
            // Force redraw before adding active transition
            setTimeout(() => {
                targetStepNode.classList.add('active');
            }, 50);
        }
    }

    function calculateQuizOutcome() {
        showQuizStep('loading');

        setTimeout(() => {
            // Decision trees matching logic
            let finalSelection = 'seva'; // fallback

            const passion = userQuizAnswers.passion;
            const skill = userQuizAnswers.skill;
            const commitment = userQuizAnswers.commitment;

            // Direct passions dominate matches
            if (passion === 'bachpanshala') {
                finalSelection = 'bachpanshala';
            } else if (passion === 'jeev') {
                finalSelection = 'jeev';
            } else if (passion === 'prakriti') {
                finalSelection = 'prakriti';
            } else if (passion === 'seva') {
                // Check if leadership/digital skills redirect Seva to Vikas or Udaan
                if (skill === 'leadership' && commitment === 'internship') {
                    finalSelection = 'vikas';
                } else if (skill === 'digital') {
                    finalSelection = 'udaan';
                } else {
                    finalSelection = 'seva';
                }
            }

            // Bind values to Outcomes Card
            const outcome = outcomesDatabase[finalSelection];
            const titleNode = document.getElementById('outcome-project-title');
            const taglineNode = document.getElementById('outcome-project-tagline');
            const descNode = document.getElementById('outcome-project-desc');

            if (titleNode) titleNode.textContent = outcome.title;
            if (taglineNode) taglineNode.textContent = outcome.tagline;
            if (descNode) descNode.textContent = outcome.desc;

            // Generate high dynamic matching percentage (e.g. 95% to 99% for premium vibes)
            const matchPercentage = Math.floor(Math.random() * 5) + 95;
            const pctNode = document.getElementById('outcome-match-pct');
            if (pctNode) pctNode.textContent = `${matchPercentage}% MATCH!`;

            // Keep track of matched ID to select in volunteer dropdown
            if (outcomeApplyBtn) outcomeApplyBtn.setAttribute('data-match', finalSelection);

            showQuizStep('outcome');
        }, 1300);
    }

    // Choices click listener
    quizChoices.forEach(choice => {
        choice.addEventListener('click', (e) => {
            const stepNode = e.target.closest('.quiz-step');
            if (!stepNode) return;
            const stepIndex = parseInt(stepNode.getAttribute('data-step'), 10);
            const val = e.target.getAttribute('data-value');

            if (stepIndex === 0) {
                userQuizAnswers.passion = val;
                currentStep = 1;
                showQuizStep(1);
            } else if (stepIndex === 1) {
                userQuizAnswers.skill = val;
                currentStep = 2;
                showQuizStep(2);
            } else if (stepIndex === 2) {
                userQuizAnswers.commitment = val;
                calculateQuizOutcome();
            }
        });
    });

    // Reset Quiz
    if (outcomeResetBtn) {
        outcomeResetBtn.addEventListener('click', () => {
            currentStep = 0;
            userQuizAnswers.passion = '';
            userQuizAnswers.skill = '';
            userQuizAnswers.commitment = '';
            showQuizStep(0);
        });
    }

    // Outcome Card Apply CTA button
    if (outcomeApplyBtn) {
        outcomeApplyBtn.addEventListener('click', () => {
            const matchedValue = outcomeApplyBtn.getAttribute('data-match');
            const selectDropdown = document.getElementById('interest');
            const volunteerSection = document.getElementById('volunteer');

            if (selectDropdown && matchedValue) {
                selectDropdown.value = matchedValue;
            }

            if (volunteerSection) {
                volunteerSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }
});
