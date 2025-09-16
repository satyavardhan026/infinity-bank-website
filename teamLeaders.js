// Centered Leadership Carousel with Left-Slide GSAP Animations
class CenteredLeadershipCarousel {
    constructor() {
        this.currentIndex = 0;
        this.cards = document.querySelectorAll('.leadership-card');
        this.indicators = document.querySelectorAll('.indicator');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.isAnimating = false;
        this.autoPlayInterval = null;
        this.autoPlayDelay = 6000; // 6 seconds for larger cards

        this.init();
    }

    init() {
        // Initialize GSAP
        gsap.registerPlugin();
        
        // Set initial states for all cards
        this.setupInitialStates();
        
        // Bind event listeners
        this.bindEvents();
        
        // Start entrance animation
        this.playEntranceAnimation();
        
        // Start auto-play
        this.startAutoPlay();
        
        // Add performance optimizations
        this.optimizePerformance();
    }

    setupInitialStates() {
        this.cards.forEach((card, index) => {
            if (index === 0) {
                // First card is active
                card.classList.add('active');
                gsap.set(card, {
                    opacity: 1,
                    visibility: 'visible',
                    x: 0,
                    rotationY: 0,
                    scale: 1,
                    z: 0
                });
            } else {
                // Other cards start off-screen to the right
                card.classList.remove('active');
                gsap.set(card, {
                    opacity: 0,
                    visibility: 'hidden',
                    x: window.innerWidth,
                    rotationY: 30,
                    scale: 0.8,
                    z: -100
                });
            }
        });

        // Set initial indicator state
        this.updateIndicators();
    }

    bindEvents() {
        // Navigation buttons
        this.nextBtn.addEventListener('click', (e) => {
            e.preventDefault();
            this.nextCard();
        });
        
        this.prevBtn.addEventListener('click', (e) => {
            e.preventDefault();
            this.prevCard();
        });

        // Indicator clicks
        this.indicators.forEach((indicator, index) => {
            indicator.addEventListener('click', (e) => {
                e.preventDefault();
                this.goToCard(index);
            });
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                this.prevCard();
            }
            if (e.key === 'ArrowRight') {
                e.preventDefault();
                this.nextCard();
            }
            if (e.key === 'Escape') {
                this.stopAutoPlay();
            }
        });

        // Pause auto-play on hover and focus
        const carousel = document.querySelector('.carousel-container');
        carousel.addEventListener('mouseenter', () => this.stopAutoPlay());
        carousel.addEventListener('mouseleave', () => this.startAutoPlay());
        carousel.addEventListener('focusin', () => this.stopAutoPlay());
        carousel.addEventListener('focusout', () => this.startAutoPlay());

        // Touch/swipe support
        this.addTouchSupport();

        // Window resize handler
        window.addEventListener('resize', () => {
            if (!this.isAnimating) {
                this.handleResize();
            }
        });
    }

    playEntranceAnimation() {
        const timeline = gsap.timeline();
        const activeCard = this.cards[0];
        
        // Set initial state for entrance
        gsap.set(activeCard, {
            opacity: 0,
            x: 200,
            rotationY: -20,
            scale: 0.8,
            rotationX: 10
        });

        // Animate the first card entrance with 3D effects
        timeline.to(activeCard, {
            opacity: 1,
            x: 0,
            rotationY: 0,
            scale: 1,
            rotationX: 0,
            duration: 1.5,
            ease: "power3.out"
        });

        // Animate card content elements
        timeline.fromTo(activeCard.querySelector('.leader-image'), 
            {
                x: -50,
                opacity: 0,
                rotationY: -15
            },
            {
                x: 0,
                opacity: 1,
                rotationY: 0,
                duration: 1,
                ease: "power2.out"
            }, 
            "-=1"
        );

        timeline.fromTo(activeCard.querySelector('.leader-details'), 
            {
                x: 50,
                opacity: 0
            },
            {
                x: 0,
                opacity: 1,
                duration: 1,
                ease: "power2.out"
            }, 
            "-=0.8"
        );

        // Animate controls entrance
        timeline.fromTo('.carousel-controls', 
            {
                y: 50,
                opacity: 0,
                scale: 0.9
            },
            {
                y: 0,
                opacity: 1,
                scale: 1,
                duration: 0.8,
                ease: "back.out(1.7)"
            }, 
            "-=0.5"
        );
    }

    nextCard() {
        if (this.isAnimating) return;
        
        const nextIndex = (this.currentIndex + 1) % this.cards.length;
        this.animateToCard(nextIndex, 'next');
    }

    prevCard() {
        if (this.isAnimating) return;
        
        const prevIndex = this.currentIndex === 0 ? this.cards.length - 1 : this.currentIndex - 1;
        this.animateToCard(prevIndex, 'prev');
    }

    goToCard(index) {
        if (this.isAnimating || index === this.currentIndex) return;
        
        const direction = index > this.currentIndex ? 'next' : 'prev';
        this.animateToCard(index, direction);
    }

    animateToCard(targetIndex, direction = 'next') {
        this.isAnimating = true;
        
        const currentCard = this.cards[this.currentIndex];
        const targetCard = this.cards[targetIndex];
        
        // Create master timeline
        const masterTimeline = gsap.timeline({
            onComplete: () => {
                this.isAnimating = false;
                this.updateActiveStates(targetIndex);
                this.currentIndex = targetIndex;
            }
        });

        // Animate current card OUT (move to left and disappear)
        const exitTimeline = gsap.timeline();
        
        // Main card exit animation - slide LEFT
        exitTimeline.to(currentCard, {
            x: -window.innerWidth - 200,
            rotationY: direction === 'next' ? -30 : 30,
            scale: 0.7,
            opacity: 0,
            duration: 0.8,
            ease: "power2.in"
        });

        // Animate current card content elements
        exitTimeline.to(currentCard.querySelector('.leader-image'), {
            x: -100,
            opacity: 0,
            rotationY: -20,
            duration: 0.6,
            ease: "power2.in"
        }, "<");

        exitTimeline.to(currentCard.querySelector('.leader-details'), {
            x: -80,
            opacity: 0,
            duration: 0.5,
            ease: "power2.in"
        }, "<0.1");

        // Animate target card IN (from right side)
        const enterTimeline = gsap.timeline();
        
        // Set initial position for incoming card
        gsap.set(targetCard, {
            visibility: 'visible',
            x: window.innerWidth + 200,
            rotationY: direction === 'next' ? 30 : -30,
            scale: 0.7,
            opacity: 0
        });

        // Main card entrance animation
        enterTimeline.to(targetCard, {
            x: 0,
            rotationY: 0,
            scale: 1,
            opacity: 1,
            duration: 1,
            ease: "power3.out"
        });

        // Animate incoming card content elements
        enterTimeline.fromTo(targetCard.querySelector('.leader-image'), 
            {
                x: 100,
                opacity: 0,
                rotationY: 20
            },
            {
                x: 0,
                opacity: 1,
                rotationY: 0,
                duration: 0.8,
                ease: "power2.out"
            }, 
            "-=0.6"
        );

        enterTimeline.fromTo(targetCard.querySelector('.leader-details'), 
            {
                x: 80,
                opacity: 0
            },
            {
                x: 0,
                opacity: 1,
                duration: 0.7,
                ease: "power2.out"
            }, 
            "-=0.5"
        );

        // Add subtle 3D rotation effect during transition
        enterTimeline.fromTo(targetCard, 
            { rotationX: 5 },
            { 
                rotationX: 0,
                duration: 0.4,
                ease: "power2.out"
            },
            "-=0.4"
        );

        // Combine timelines
        masterTimeline.add(exitTimeline, 0);
        masterTimeline.add(enterTimeline, 0.2);

        // Animate indicators
        this.animateIndicators(targetIndex);
        
        // Add button feedback
        this.animateButtonFeedback(direction === 'next' ? this.nextBtn : this.prevBtn);
    }

    animateIndicators(targetIndex) {
        const currentIndicator = document.querySelector('.indicator.active');
        const targetIndicator = this.indicators[targetIndex];

        // Animate current indicator out
        if (currentIndicator) {
            gsap.to(currentIndicator, {
                scale: 0.9,
                opacity: 0.6,
                duration: 0.2,
                ease: "power2.out"
            });
        }

        // Animate target indicator in
        gsap.to(targetIndicator, {
            scale: 1.2,
            duration: 0.4,
            ease: "elastic.out(1, 0.6)",
            onComplete: () => {
                this.updateIndicators();
                gsap.to(targetIndicator, {
                    scale: 1,
                    duration: 0.2,
                    ease: "power2.out"
                });
            }
        });
    }

    animateButtonFeedback(button) {
        const timeline = gsap.timeline();
        
        timeline.to(button, {
            scale: 0.95,
            duration: 0.1,
            ease: "power2.out"
        });
        
        timeline.to(button, {
            scale: 1.05,
            duration: 0.2,
            ease: "back.out(1.7)"
        });
        
        timeline.to(button, {
            scale: 1,
            duration: 0.1,
            ease: "power2.out"
        });
    }

    updateActiveStates(newIndex) {
        // Remove active class from all cards
        this.cards.forEach(card => {
            card.classList.remove('active');
        });
        
        // Add active class to new card
        this.cards[newIndex].classList.add('active');
    }

    updateIndicators() {
        this.indicators.forEach((indicator, index) => {
            if (index === this.currentIndex) {
                indicator.classList.add('active');
            } else {
                indicator.classList.remove('active');
            }
        });
    }

    startAutoPlay() {
        this.stopAutoPlay();
        this.autoPlayInterval = setInterval(() => {
            this.nextCard();
        }, this.autoPlayDelay);
    }

    stopAutoPlay() {
        if (this.autoPlayInterval) {
            clearInterval(this.autoPlayInterval);
            this.autoPlayInterval = null;
        }
    }

    addTouchSupport() {
        let startX = 0;
        let startY = 0;
        let threshold = 100; // Increased threshold for larger cards

        const carousel = document.querySelector('.carousel-container');

        carousel.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
            this.stopAutoPlay();
        }, { passive: true });

        carousel.addEventListener('touchmove', (e) => {
            e.preventDefault();
        }, { passive: false });

        carousel.addEventListener('touchend', (e) => {
            if (!startX || !startY) return;

            const endX = e.changedTouches[0].clientX;
            const endY = e.changedTouches[0].clientY;

            const diffX = startX - endX;
            const diffY = startY - endY;

            // Only handle horizontal swipes
            if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > threshold) {
                if (diffX > 0) {
                    this.nextCard(); // Swipe left - next card
                } else {
                    this.prevCard(); // Swipe right - previous card
                }
            }

            startX = 0;
            startY = 0;
            this.startAutoPlay();
        }, { passive: true });
    }

    handleResize() {
        // Recalculate positions on resize
        this.cards.forEach((card, index) => {
            if (index !== this.currentIndex) {
                gsap.set(card, {
                    x: window.innerWidth,
                    visibility: 'hidden',
                    opacity: 0
                });
            }
        });
    }

    optimizePerformance() {
        // Use GSAP's performance settings
        gsap.config({
            force3D: true,
            autoSleep: 60,
            nullTargetWarn: false
        });

        // Intersection Observer for performance
        const observeCarousel = () => {
            const carousel = document.querySelector('.carousel-container');
            
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        // Resume animations when visible
                        gsap.globalTimeline.resume();
                        this.startAutoPlay();
                    } else {
                        // Pause animations when not visible
                        gsap.globalTimeline.pause();
                        this.stopAutoPlay();
                    }
                });
            }, {
                threshold: 0.1
            });
            
            observer.observe(carousel);
        };

        observeCarousel();
    }

    // Method to add card hover effects
    addHoverEffects() {
        this.cards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                if (!card.classList.contains('active') || this.isAnimating) return;
                
                gsap.to(card.querySelector('.card-inner'), {
                    y: -15,
                    rotationX: 3,
                    scale: 1.02,
                    duration: 0.4,
                    ease: "power2.out"
                });

                gsap.to(card.querySelector('.leader-image img'), {
                    scale: 1.1,
                    duration: 0.6,
                    ease: "power2.out"
                });
            });

            card.addEventListener('mouseleave', () => {
                if (!card.classList.contains('active')) return;
                
                gsap.to(card.querySelector('.card-inner'), {
                    y: 0,
                    rotationX: 0,
                    scale: 1,
                    duration: 0.4,
                    ease: "power2.out"
                });

                gsap.to(card.querySelector('.leader-image img'), {
                    scale: 1,
                    duration: 0.6,
                    ease: "power2.out"
                });
            });
        });
    }

    // Accessibility improvements
    addAccessibility() {
        // Add ARIA labels
        this.cards.forEach((card, index) => {
            card.setAttribute('role', 'tabpanel');
            card.setAttribute('aria-label', `Leadership card ${index + 1}`);
        });

        this.indicators.forEach((indicator, index) => {
            indicator.setAttribute('role', 'tab');
            indicator.setAttribute('aria-label', `Go to card ${index + 1}`);
        });

        // Focus management
        this.nextBtn.setAttribute('aria-label', 'Next leadership card');
        this.prevBtn.setAttribute('aria-label', 'Previous leadership card');
    }

    // Method to destroy carousel and clean up
    destroy() {
        this.stopAutoPlay();
        gsap.killTweensOf('*');
        
        // Remove event listeners
        this.nextBtn.removeEventListener('click', this.nextCard);
        this.prevBtn.removeEventListener('click', this.prevCard);
        document.removeEventListener('keydown', this.handleKeydown);
        window.removeEventListener('resize', this.handleResize);
    }
}

// Animation utilities for enhanced effects
class AnimationUtils {
    static createParticleEffect(element) {
        const particles = [];
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.style.position = 'absolute';
            particle.style.width = '4px';
            particle.style.height = '4px';
            particle.style.background = '#4facfe';
            particle.style.borderRadius = '50%';
            particle.style.pointerEvents = 'none';
            element.appendChild(particle);
            particles.push(particle);
        }

        particles.forEach((particle, i) => {
            gsap.to(particle, {
                x: Math.random() * 200 - 100,
                y: Math.random() * 200 - 100,
                opacity: 0,
                duration: Math.random() * 2 + 1,
                delay: i * 0.05,
                ease: "power2.out",
                onComplete: () => particle.remove()
            });
        });
    }

    static createGlowPulse(element) {
        gsap.to(element, {
            boxShadow: "0 0 50px rgba(79, 172, 254, 0.8)",
            duration: 1,
            ease: "power2.inOut",
            yoyo: true,
            repeat: 3
        });
    }
}

// Initialize carousel when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const carousel = new CenteredLeadershipCarousel();
    carousel.addHoverEffects();
    carousel.addAccessibility();
    
    // Add special effects on button clicks
    document.getElementById('nextBtn').addEventListener('click', (e) => {
        AnimationUtils.createParticleEffect(e.currentTarget);
    });
    
    document.getElementById('prevBtn').addEventListener('click', (e) => {
        AnimationUtils.createParticleEffect(e.currentTarget);
    });
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CenteredLeadershipCarousel, AnimationUtils };
}


// =====leadership Team=====

