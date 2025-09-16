// Infinity Bank of India - Interactive JavaScript
// Enhanced with animations, form validations, and dynamic effects

(function() {
    'use strict';

    // DOM Ready Function
    function domReady(fn) {
        if (document.readyState === 'complete' || document.readyState === 'interactive') {
            setTimeout(fn, 1);
        } else {
            document.addEventListener('DOMContentLoaded', fn);
        }
    }

    // Main Application Object
    const InfinityBank = {
        // Initialize all components
        init: function() {
            this.navigation.init();
            this.animations.init();
            this.forms.init();
            this.interactions.init();
            this.utils.init();
            this.counters.init();
            this.faq.init();
            this.smoothScroll.init();
            this.lazyLoad.init();
            this.notifications.init();
        },

        // Navigation Module
        navigation: {
            init: function() {
                this.setupMobileMenu();
                this.setupScrollHeader();
                this.setupActiveLinks();
            },

            setupMobileMenu: function() {
                const hamburger = document.querySelector('.hamburger');
                const navMenu = document.querySelector('.nav-menu');
                const navLinks = document.querySelectorAll('.nav-link');

                if (hamburger && navMenu) {
                    hamburger.addEventListener('click', function() {
                        hamburger.classList.toggle('active');
                        navMenu.classList.toggle('active');
                        
                        // Add animation class
                        navMenu.style.animation = navMenu.classList.contains('active') 
                            ? 'slideInRight 0.3s ease-out' 
                            : 'slideOutRight 0.3s ease-out';
                    });

                    // Close menu when clicking on nav links
                    navLinks.forEach(link => {
                        link.addEventListener('click', () => {
                            hamburger.classList.remove('active');
                            navMenu.classList.remove('active');
                        });
                    });

                    // Close menu when clicking outside
                    document.addEventListener('click', function(e) {
                        if (!hamburger.contains(e.target) && !navMenu.contains(e.target)) {
                            hamburger.classList.remove('active');
                            navMenu.classList.remove('active');
                        }
                    });
                }
            },

            setupScrollHeader: function() {
                const header = document.querySelector('.header');
                if (!header) return;

                let lastScrollTop = 0;
                let ticking = false;

                function updateHeader() {
                    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
                    
                    if (scrollTop > 100) {
                        header.classList.add('scrolled');
                    } else {
                        header.classList.remove('scrolled');
                    }

                    // Hide/show header based on scroll direction
                    if (scrollTop > lastScrollTop && scrollTop > 200) {
                        header.style.transform = 'translateY(-100%)';
                    } else {
                        header.style.transform = 'translateY(0)';
                    }

                    lastScrollTop = scrollTop;
                    ticking = false;
                }

                function requestTick() {
                    if (!ticking) {
                        requestAnimationFrame(updateHeader);
                        ticking = true;
                    }
                }

                window.addEventListener('scroll', requestTick);
            },

            setupActiveLinks: function() {
                const sections = document.querySelectorAll('section[id]');
                const navLinks = document.querySelectorAll('.nav-link[href^="#"]');

                if (sections.length === 0) return;

                function updateActiveLinks() {
                    const scrollPos = window.scrollY + 100;

                    sections.forEach(section => {
                        const sectionTop = section.offsetTop;
                        const sectionBottom = sectionTop + section.offsetHeight;
                        const sectionId = section.getAttribute('id');

                        if (scrollPos >= sectionTop && scrollPos < sectionBottom) {
                            navLinks.forEach(link => {
                                link.classList.remove('active');
                                if (link.getAttribute('href') === `#${sectionId}`) {
                                    link.classList.add('active');
                                }
                            });
                        }
                    });
                }

                window.addEventListener('scroll', InfinityBank.utils.throttle(updateActiveLinks, 100));
            }
        },

        // Animations Module
        animations: {
            init: function() {
                this.setupIntersectionObserver();
                this.setupCountAnimations();
                this.setupParallaxEffects();
                this.setupHoverAnimations();
            },

            setupIntersectionObserver: function() {
                const observerOptions = {
                    threshold: 0.1,
                    rootMargin: '0px 0px -50px 0px'
                };

                const observer = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('animate-in');
                            
                            // Add staggered animation for grid items
                            if (entry.target.classList.contains('services-grid') || 
                                entry.target.classList.contains('loan-grid')) {
                                this.animateGridItems(entry.target);
                            }
                        }
                    });
                }, observerOptions);

                // Observe elements with animation classes
                const animatedElements = document.querySelectorAll([
                    '.service-card',
                    '.loan-card',
                    '.contact-card',
                    '.award-card',
                    '.leader-card',
                    '.mv-card',
                    '.digital-service-card',
                    '.support-card',
                    '.section-title',
                    '.hero-content'
                ].join(','));

                animatedElements.forEach(el => {
                    el.classList.add('fade-in-up');
                    observer.observe(el);
                });
            },

            animateGridItems: function(container) {
                const items = container.querySelectorAll('.service-card, .loan-card');
                items.forEach((item, index) => {
                    setTimeout(() => {
                        item.classList.add('animate-in');
                    }, index * 100);
                });
            },

            setupCountAnimations: function() {
                const counters = document.querySelectorAll('.stat-number[data-target]');
                
                counters.forEach(counter => {
                    const target = parseInt(counter.getAttribute('data-target'));
                    const duration = 2000; // 2 seconds
                    const increment = target / (duration / 16); // 60fps
                    let current = 0;

                    const observer = new IntersectionObserver((entries) => {
                        entries.forEach(entry => {
                            if (entry.isIntersecting) {
                                this.animateCounter(counter, current, target, increment);
                                observer.unobserve(entry.target);
                            }
                        });
                    });

                    observer.observe(counter);
                });
            },

            animateCounter: function(element, current, target, increment) {
                const timer = setInterval(() => {
                    current += increment;
                    if (current >= target) {
                        current = target;
                        clearInterval(timer);
                    }
                    element.textContent = Math.floor(current).toLocaleString();
                }, 16);
            },

            setupParallaxEffects: function() {
                const parallaxElements = document.querySelectorAll('.hero-graphic, .about-graphic');
                
                function updateParallax() {
                    const scrolled = window.pageYOffset;
                    parallaxElements.forEach(element => {
                        const rate = scrolled * -0.5;
                        element.style.transform = `translateY(${rate}px)`;
                    });
                }

                window.addEventListener('scroll', InfinityBank.utils.throttle(updateParallax, 16));
            },

            setupHoverAnimations: function() {
                // Add ripple effect to buttons
                const buttons = document.querySelectorAll('.btn, .service-btn, .loan-btn');
                
                buttons.forEach(button => {
                    button.addEventListener('click', function(e) {
                        const ripple = document.createElement('span');
                        const rect = button.getBoundingClientRect();
                        const size = Math.max(rect.width, rect.height);
                        const x = e.clientX - rect.left - size / 2;
                        const y = e.clientY - rect.top - size / 2;
                        
                        ripple.style.width = ripple.style.height = size + 'px';
                        ripple.style.left = x + 'px';
                        ripple.style.top = y + 'px';
                        ripple.classList.add('ripple');
                        
                        button.appendChild(ripple);
                        
                        setTimeout(() => {
                            ripple.remove();
                        }, 600);
                    });
                });
            }
        },

        // Forms Module
        forms: {
            init: function() {
                this.setupContactForm();
                this.setupFormValidation();
                this.setupRealTimeValidation();
            },

            setupContactForm: function() {
                const contactForm = document.getElementById('contactForm');
                if (!contactForm) return;

                contactForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    this.handleContactFormSubmission(contactForm);
                });
            },

            handleContactFormSubmission: function(form) {
                const formData = new FormData(form);
                const submitBtn = form.querySelector('.submit-btn');
                const originalText = submitBtn.textContent;

                // Show loading state
                submitBtn.textContent = 'Sending...';
                submitBtn.disabled = true;
                submitBtn.classList.add('loading');

                // Simulate API call
                setTimeout(() => {
                    // Reset button
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                    submitBtn.classList.remove('loading');

                    // Show success message
                    InfinityBank.notifications.show('Thank you for your message! We will get back to you soon.', 'success');
                    
                    // Reset form
                    form.reset();
                }, 2000);
            },

            setupFormValidation: function() {
                // Exclude loan application form from general form validation to prevent conflicts
                const forms = document.querySelectorAll('form:not(#loanApplicationForm)');
                
                forms.forEach(form => {
                    const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
                    
                    inputs.forEach(input => {
                        input.addEventListener('blur', () => {
                            this.validateField(input);
                        });
                        
                        input.addEventListener('focus', () => {
                            this.clearFieldError(input);
                        });
                    });
                });
            },

            setupRealTimeValidation: function() {
                // Exclude loan application form inputs from general validation
                const emailInputs = document.querySelectorAll('form:not(#loanApplicationForm) input[type="email"]');
                const phoneInputs = document.querySelectorAll('form:not(#loanApplicationForm) input[type="tel"]');

                emailInputs.forEach(input => {
                    input.addEventListener('input', InfinityBank.utils.debounce(() => {
                        this.validateEmail(input);
                    }, 500));
                });

                phoneInputs.forEach(input => {
                    input.addEventListener('input', () => {
                        this.formatPhoneNumber(input);
                    });
                });
            },

            validateField: function(field) {
                const value = field.value.trim();
                const fieldType = field.type;
                let isValid = true;
                let errorMessage = '';

                if (field.hasAttribute('required') && !value) {
                    isValid = false;
                    errorMessage = 'This field is required';
                } else if (fieldType === 'email' && value && !this.isValidEmail(value)) {
                    isValid = false;
                    errorMessage = 'Please enter a valid email address';
                } else if (fieldType === 'tel' && value && !this.isValidPhone(value)) {
                    isValid = false;
                    errorMessage = 'Please enter a valid phone number';
                }

                if (isValid) {
                    this.showFieldSuccess(field);
                } else {
                    this.showFieldError(field, errorMessage);
                }

                return isValid;
            },

            validateEmail: function(input) {
                const value = input.value.trim();
                if (value && !this.isValidEmail(value)) {
                    this.showFieldError(input, 'Please enter a valid email address');
                } else if (value) {
                    this.showFieldSuccess(input);
                }
            },

            formatPhoneNumber: function(input) {
                let value = input.value.replace(/\D/g, '');
                if (value.length >= 6) {
                    value = value.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
                } else if (value.length >= 3) {
                    value = value.replace(/(\d{3})(\d{3})/, '($1) $2');
                }
                input.value = value;
            },

            isValidEmail: function(email) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                return emailRegex.test(email);
            },

            isValidPhone: function(phone) {
                const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
                return phoneRegex.test(phone.replace(/\D/g, ''));
            },

            showFieldError: function(field, message) {
                this.clearFieldError(field);
                
                field.classList.add('field-error');
                
                const errorDiv = document.createElement('div');
                errorDiv.className = 'field-error-message';
                errorDiv.textContent = message;
                
                field.parentNode.appendChild(errorDiv);
            },

            showFieldSuccess: function(field) {
                this.clearFieldError(field);
                field.classList.add('field-success');
            },

            clearFieldError: function(field) {
                field.classList.remove('field-error', 'field-success');
                const errorMessage = field.parentNode.querySelector('.field-error-message');
                if (errorMessage) {
                    errorMessage.remove();
                }
            }
        },

        // Interactions Module
        interactions: {
            init: function() {
                this.setupTooltips();
                this.setupModals();
                this.setupTabs();
                this.setupAccordions();
                this.setupCarousels();
                this.setupSearchFunctionality();
            },

            setupTooltips: function() {
                const elementsWithTooltips = document.querySelectorAll('[data-tooltip]');
                
                elementsWithTooltips.forEach(element => {
                    element.addEventListener('mouseenter', (e) => {
                        this.showTooltip(e.target);
                    });
                    
                    element.addEventListener('mouseleave', (e) => {
                        this.hideTooltip(e.target);
                    });
                });
            },

            showTooltip: function(element) {
                const tooltipText = element.getAttribute('data-tooltip');
                const tooltip = document.createElement('div');
                tooltip.className = 'tooltip';
                tooltip.textContent = tooltipText;
                
                document.body.appendChild(tooltip);
                
                const rect = element.getBoundingClientRect();
                tooltip.style.left = rect.left + (rect.width / 2) - (tooltip.offsetWidth / 2) + 'px';
                tooltip.style.top = rect.top - tooltip.offsetHeight - 8 + 'px';
                
                setTimeout(() => tooltip.classList.add('visible'), 10);
            },

            hideTooltip: function(element) {
                const tooltip = document.querySelector('.tooltip');
                if (tooltip) {
                    tooltip.classList.remove('visible');
                    setTimeout(() => tooltip.remove(), 300);
                }
            },

            setupModals: function() {
                const modalTriggers = document.querySelectorAll('[data-modal]');
                const modals = document.querySelectorAll('.modal');
                const closeButtons = document.querySelectorAll('.modal-close');

                modalTriggers.forEach(trigger => {
                    trigger.addEventListener('click', (e) => {
                        e.preventDefault();
                        const modalId = trigger.getAttribute('data-modal');
                        this.openModal(modalId);
                    });
                });

                closeButtons.forEach(button => {
                    button.addEventListener('click', () => {
                        this.closeModal();
                    });
                });

                // Close modal on overlay click
                modals.forEach(modal => {
                    modal.addEventListener('click', (e) => {
                        if (e.target === modal) {
                            this.closeModal();
                        }
                    });
                });

                // Close modal on ESC key
                document.addEventListener('keydown', (e) => {
                    if (e.key === 'Escape') {
                        this.closeModal();
                    }
                });
            },

            openModal: function(modalId) {
                const modal = document.getElementById(modalId);
                if (modal) {
                    modal.classList.add('active');
                    document.body.classList.add('modal-open');
                }
            },

            closeModal: function() {
                const activeModal = document.querySelector('.modal.active');
                if (activeModal) {
                    activeModal.classList.remove('active');
                    document.body.classList.remove('modal-open');
                }
            },

            setupTabs: function() {
                const tabContainers = document.querySelectorAll('.tabs');
                
                tabContainers.forEach(container => {
                    const tabButtons = container.querySelectorAll('.tab-button');
                    const tabContents = container.querySelectorAll('.tab-content');
                    
                    tabButtons.forEach(button => {
                        button.addEventListener('click', () => {
                            const targetTab = button.getAttribute('data-tab');
                            
                            // Remove active class from all buttons and contents
                            tabButtons.forEach(btn => btn.classList.remove('active'));
                            tabContents.forEach(content => content.classList.remove('active'));
                            
                            // Add active class to clicked button and corresponding content
                            button.classList.add('active');
                            const targetContent = container.querySelector(`[data-tab-content="${targetTab}"]`);
                            if (targetContent) {
                                targetContent.classList.add('active');
                            }
                        });
                    });
                });
            },

            setupAccordions: function() {
                const accordionItems = document.querySelectorAll('.accordion-item');
                
                accordionItems.forEach(item => {
                    const trigger = item.querySelector('.accordion-trigger');
                    
                    if (trigger) {
                        trigger.addEventListener('click', () => {
                            const isActive = item.classList.contains('active');
                            
                            // Close all accordion items
                            accordionItems.forEach(accordionItem => {
                                accordionItem.classList.remove('active');
                            });
                            
                            // Open clicked item if it wasn't active
                            if (!isActive) {
                                item.classList.add('active');
                            }
                        });
                    }
                });
            },

            setupCarousels: function() {
                const carousels = document.querySelectorAll('.carousel');
                
                carousels.forEach(carousel => {
                    const slides = carousel.querySelectorAll('.carousel-slide');
                    const prevBtn = carousel.querySelector('.carousel-prev');
                    const nextBtn = carousel.querySelector('.carousel-next');
                    const indicators = carousel.querySelectorAll('.carousel-indicator');
                    
                    let currentSlide = 0;
                    
                    function showSlide(index) {
                        slides.forEach(slide => slide.classList.remove('active'));
                        indicators.forEach(indicator => indicator.classList.remove('active'));
                        
                        if (slides[index]) {
                            slides[index].classList.add('active');
                        }
                        if (indicators[index]) {
                            indicators[index].classList.add('active');
                        }
                    }
                    
                    if (nextBtn) {
                        nextBtn.addEventListener('click', () => {
                            currentSlide = (currentSlide + 1) % slides.length;
                            showSlide(currentSlide);
                        });
                    }
                    
                    if (prevBtn) {
                        prevBtn.addEventListener('click', () => {
                            currentSlide = (currentSlide - 1 + slides.length) % slides.length;
                            showSlide(currentSlide);
                        });
                    }
                    
                    indicators.forEach((indicator, index) => {
                        indicator.addEventListener('click', () => {
                            currentSlide = index;
                            showSlide(currentSlide);
                        });
                    });
                    
                    // Auto-play functionality
                    if (carousel.hasAttribute('data-autoplay')) {
                        const interval = parseInt(carousel.getAttribute('data-autoplay')) || 5000;
                        setInterval(() => {
                            currentSlide = (currentSlide + 1) % slides.length;
                            showSlide(currentSlide);
                        }, interval);
                    }
                });
            },

            setupSearchFunctionality: function() {
                const searchInputs = document.querySelectorAll('.search-input');
                
                searchInputs.forEach(input => {
                    const searchContainer = input.closest('.search-container');
                    const searchResults = searchContainer?.querySelector('.search-results');
                    
                    if (searchResults) {
                        input.addEventListener('input', InfinityBank.utils.debounce((e) => {
                            this.performSearch(e.target.value, searchResults);
                        }, 300));
                    }
                });
            },

            performSearch: function(query, resultsContainer) {
                if (query.length < 2) {
                    resultsContainer.innerHTML = '';
                    resultsContainer.classList.remove('active');
                    return;
                }

                // Simulate search results
                const mockResults = [
                    'Account Opening',
                    'Money Transfer',
                    'Loan Application',
                    'Credit Card Services',
                    'Branch Locator',
                    'Customer Support'
                ].filter(item => item.toLowerCase().includes(query.toLowerCase()));

                resultsContainer.innerHTML = mockResults.map(result => 
                    `<div class="search-result-item">${result}</div>`
                ).join('');

                resultsContainer.classList.add('active');
            }
        },

        // Utility Functions
        utils: {
            init: function() {
                this.setupBackToTop();
                this.setupPageLoader();
            },

            throttle: function(func, limit) {
                let inThrottle;
                return function() {
                    const args = arguments;
                    const context = this;
                    if (!inThrottle) {
                        func.apply(context, args);
                        inThrottle = true;
                        setTimeout(() => inThrottle = false, limit);
                    }
                };
            },

            debounce: function(func, wait, immediate) {
                let timeout;
                return function() {
                    const context = this;
                    const args = arguments;
                    const later = function() {
                        timeout = null;
                        if (!immediate) func.apply(context, args);
                    };
                    const callNow = immediate && !timeout;
                    clearTimeout(timeout);
                    timeout = setTimeout(later, wait);
                    if (callNow) func.apply(context, args);
                };
            },

            setupBackToTop: function() {
                const backToTopBtn = document.createElement('button');
                backToTopBtn.className = 'back-to-top';
                backToTopBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
                backToTopBtn.setAttribute('aria-label', 'Back to top');
                document.body.appendChild(backToTopBtn);

                backToTopBtn.addEventListener('click', () => {
                    window.scrollTo({
                        top: 0,
                        behavior: 'smooth'
                    });
                });

                window.addEventListener('scroll', this.throttle(() => {
                    if (window.pageYOffset > 300) {
                        backToTopBtn.classList.add('visible');
                    } else {
                        backToTopBtn.classList.remove('visible');
                    }
                }, 100));
            },

            setupPageLoader: function() {
                const loader = document.querySelector('.page-loader');
                if (loader) {
                    window.addEventListener('load', () => {
                        setTimeout(() => {
                            loader.classList.add('fade-out');
                            setTimeout(() => {
                                loader.remove();
                            }, 500);
                        }, 1000);
                    });
                }
            },

            formatCurrency: function(amount, currency = 'INR') {
                return new Intl.NumberFormat('en-IN', {
                    style: 'currency',
                    currency: currency
                }).format(amount);
            },

            formatDate: function(date) {
                return new Intl.DateTimeFormat('en-IN').format(date);
            }
        },

        // Counter Animations
        counters: {
            init: function() {
                this.setupCounters();
            },

            setupCounters: function() {
                const counters = document.querySelectorAll('[data-counter]');
                
                const observerOptions = {
                    threshold: 0.5,
                    rootMargin: '0px'
                };

                const observer = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            this.animateCounter(entry.target);
                            observer.unobserve(entry.target);
                        }
                    });
                }, observerOptions);

                counters.forEach(counter => {
                    observer.observe(counter);
                });
            },

            animateCounter: function(element) {
                const target = parseInt(element.getAttribute('data-counter'));
                const duration = 2000;
                const step = target / (duration / 16);
                let current = 0;

                const timer = setInterval(() => {
                    current += step;
                    if (current >= target) {
                        current = target;
                        clearInterval(timer);
                    }
                    element.textContent = Math.floor(current).toLocaleString();
                }, 16);
            }
        },

        // FAQ Module
        faq: {
            init: function() {
                this.setupFaqItems();
            },

            setupFaqItems: function() {
                const faqItems = document.querySelectorAll('.faq-item');
                
                faqItems.forEach(item => {
                    const question = item.querySelector('.faq-question');
                    
                    if (question) {
                        question.addEventListener('click', () => {
                            const isActive = item.classList.contains('active');
                            
                            // Close all FAQ items
                            faqItems.forEach(faqItem => {
                                faqItem.classList.remove('active');
                            });
                            
                            // Open clicked item if it wasn't active
                            if (!isActive) {
                                item.classList.add('active');
                            }
                        });
                    }
                });
            }
        },

        // Smooth Scroll
        smoothScroll: {
            init: function() {
                this.setupSmoothScrollLinks();
            },

            setupSmoothScrollLinks: function() {
                const smoothScrollLinks = document.querySelectorAll('a[href^="#"]');
                
                smoothScrollLinks.forEach(link => {
                    link.addEventListener('click', (e) => {
                        const href = link.getAttribute('href');
                        if (href === '#') return;
                        
                        const target = document.querySelector(href);
                        if (target) {
                            e.preventDefault();
                            
                            const headerOffset = 80;
                            const elementPosition = target.offsetTop;
                            const offsetPosition = elementPosition - headerOffset;
                            
                            window.scrollTo({
                                top: offsetPosition,
                                behavior: 'smooth'
                            });
                        }
                    });
                });
            }
        },

        // Lazy Loading
        lazyLoad: {
            init: function() {
                this.setupLazyImages();
            },

            setupLazyImages: function() {
                const lazyImages = document.querySelectorAll('img[data-src]');
                
                if ('IntersectionObserver' in window) {
                    const imageObserver = new IntersectionObserver((entries) => {
                        entries.forEach(entry => {
                            if (entry.isIntersecting) {
                                const img = entry.target;
                                img.src = img.getAttribute('data-src');
                                img.classList.remove('lazy');
                                imageObserver.unobserve(img);
                            }
                        });
                    });

                    lazyImages.forEach(img => {
                        imageObserver.observe(img);
                    });
                } else {
                    // Fallback for older browsers
                    lazyImages.forEach(img => {
                        img.src = img.getAttribute('data-src');
                        img.classList.remove('lazy');
                    });
                }
            }
        },

        // Notifications
        notifications: {
            init: function() {
                this.createNotificationContainer();
            },

            createNotificationContainer: function() {
                if (!document.querySelector('.notification-container')) {
                    const container = document.createElement('div');
                    container.className = 'notification-container';
                    document.body.appendChild(container);
                }
            },

            show: function(message, type = 'info', duration = 5000) {
                const container = document.querySelector('.notification-container');
                const notification = document.createElement('div');
                notification.className = `notification notification-${type}`;
                
                const icon = this.getNotificationIcon(type);
                notification.innerHTML = `
                    <div class="notification-content">
                        <i class="${icon}"></i>
                        <span>${message}</span>
                        <button class="notification-close" aria-label="Close notification">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                `;
                
                container.appendChild(notification);
                
                // Animate in
                setTimeout(() => notification.classList.add('visible'), 10);
                
                // Auto-hide
                const autoHideTimer = setTimeout(() => {
                    this.hide(notification);
                }, duration);
                
                // Manual close
                notification.querySelector('.notification-close').addEventListener('click', () => {
                    clearTimeout(autoHideTimer);
                    this.hide(notification);
                });
            },

            hide: function(notification) {
                notification.classList.remove('visible');
                setTimeout(() => {
                    if (notification.parentNode) {
                        notification.parentNode.removeChild(notification);
                    }
                }, 300);
            },

            getNotificationIcon: function(type) {
                const icons = {
                    success: 'fas fa-check-circle',
                    error: 'fas fa-exclamation-circle',
                    warning: 'fas fa-exclamation-triangle',
                    info: 'fas fa-info-circle'
                };
                return icons[type] || icons.info;
            }
        }
    };

    // Initialize when DOM is ready
    domReady(() => {
        InfinityBank.init();
    });

    // Add CSS for animations and effects
    const style = document.createElement('style');
    style.textContent = `
        /* Animation Classes */
        .fade-in-up {
            opacity: 0;
            transform: translateY(30px);
            transition: all 0.6s ease-out;
        }
        
        .fade-in-up.animate-in {
            opacity: 1;
            transform: translateY(0);
        }
        
        /* Ripple Effect */
        .ripple {
            position: absolute;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.3);
            animation: ripple-animation 0.6s linear;
            pointer-events: none;
        }
        
        @keyframes ripple-animation {
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
        
        /* Form Field States */
        .field-error {
            border-color: #ef4444 !important;
            box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1) !important;
        }
        
        .field-success {
            border-color: #10b981 !important;
            box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1) !important;
        }
        
        .field-error-message {
            color: #ef4444;
            font-size: 0.875rem;
            margin-top: 0.5rem;
            animation: fadeIn 0.3s ease-out;
        }
        
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        
        /* Back to Top Button */
        .back-to-top {
            position: fixed;
            bottom: 2rem;
            right: 2rem;
            width: 50px;
            height: 50px;
            background: var(--gradient-primary);
            color: white;
            border: none;
            border-radius: 50%;
            cursor: pointer;
            opacity: 0;
            visibility: hidden;
            transform: translateY(20px);
            transition: all 0.3s ease-out;
            z-index: 1000;
            box-shadow: var(--shadow-lg);
        }
        
        .back-to-top.visible {
            opacity: 1;
            visibility: visible;
            transform: translateY(0);
        }
        
        .back-to-top:hover {
            transform: translateY(-5px) scale(1.1);
            box-shadow: var(--shadow-xl);
        }
        
        /* Tooltip */
        .tooltip {
            position: absolute;
            background: rgba(0, 0, 0, 0.9);
            color: white;
            padding: 0.5rem 1rem;
            border-radius: 4px;
            font-size: 0.875rem;
            white-space: nowrap;
            z-index: 10000;
            opacity: 0;
            transform: translateY(10px);
            transition: all 0.3s ease-out;
            pointer-events: none;
        }
        
        .tooltip.visible {
            opacity: 1;
            transform: translateY(0);
        }
        
        .tooltip::after {
            content: '';
            position: absolute;
            top: 100%;
            left: 50%;
            margin-left: -5px;
            border-width: 5px;
            border-style: solid;
            border-color: rgba(0, 0, 0, 0.9) transparent transparent transparent;
        }
        
        /* Notifications */
        .notification-container {
            position: fixed;
            top: 2rem;
            right: 2rem;
            z-index: 10000;
            display: flex;
            flex-direction: column;
            gap: 1rem;
        }
        
        .notification {
            min-width: 300px;
            max-width: 500px;
            background: white;
            border-radius: var(--border-radius-lg);
            box-shadow: var(--shadow-xl);
            opacity: 0;
            transform: translateX(100%);
            transition: all 0.3s ease-out;
        }
        
        .notification.visible {
            opacity: 1;
            transform: translateX(0);
        }
        
        .notification-content {
            display: flex;
            align-items: center;
            padding: 1rem 1.5rem;
            gap: 0.75rem;
        }
        
        .notification-success { border-left: 4px solid #10b981; }
        .notification-error { border-left: 4px solid #ef4444; }
        .notification-warning { border-left: 4px solid #f59e0b; }
        .notification-info { border-left: 4px solid #3b82f6; }
        
        .notification-success i { color: #10b981; }
        .notification-error i { color: #ef4444; }
        .notification-warning i { color: #f59e0b; }
        .notification-info i { color: #3b82f6; }
        
        .notification-close {
            background: none;
            border: none;
            color: #6b7280;
            cursor: pointer;
            padding: 0.25rem;
            margin-left: auto;
            transition: color 0.2s ease-out;
        }
        
        .notification-close:hover {
            color: #374151;
        }
        
        /* Loading Animations */
        .btn.loading::after {
            content: '';
            width: 16px;
            height: 16px;
            margin-left: 10px;
            border: 2px solid transparent;
            border-top: 2px solid currentColor;
            border-radius: 50%;
            animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
            to {
                transform: rotate(360deg);
            }
        }
        
        /* Mobile Responsive */
        @media (max-width: 768px) {
            .back-to-top {
                bottom: 1rem;
                right: 1rem;
                width: 45px;
                height: 45px;
            }
            
            .notification-container {
                top: 1rem;
                right: 1rem;
                left: 1rem;
            }
            
            .notification {
                min-width: auto;
            }
        }
    `;
    
    document.head.appendChild(style);


})();
