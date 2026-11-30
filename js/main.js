/**
 * Community Wellbeing Hub - Main JavaScript
 * 
 * Handles common functionality across all pages:
 * - Mobile navigation
 * - Newsletter forms
 * - Contact forms (with EmailJS)
 * - Search functionality
 * - Service filtering
 * - News filtering
 * - Carousel
 * - FAQ accordion
 * - Text-to-speech
 * - Social sharing
 * - Live chat
 * - Form validation
 * - Smooth scrolling
 * - Notifications
 * 
 * @author Community Wellbeing Hub
 * @version 1.1.0
 */

(function() {
    'use strict';

    // =========================================================================
    // DOM ELEMENTS CACHE
    // =========================================================================

    const elements = {
        navToggle: document.querySelector('.nav-toggle'),
        mainNav: document.querySelector('.main-nav'),
        newsletterForms: document.querySelectorAll('.newsletter-form'),
        contactForm: document.getElementById('contact-form'),
        searchInputs: document.querySelectorAll('[type="search"]'),
        filterButtons: document.querySelectorAll('.filter-btn'),
        serviceCards: document.querySelectorAll('.service-card'),
        newsCards: document.querySelectorAll('.news-article'),
        carousel: document.querySelector('.news-carousel'),
        carouselPrev: document.querySelector('.carousel-btn:first-of-type'),
        carouselNext: document.querySelector('.carousel-btn:last-of-type'),
        carouselPause: document.querySelector('.carousel-pause'),
        faqItems: document.querySelectorAll('.faq-item'),
        textToSpeechBtn: document.getElementById('text-to-speech-btn'),
        shareButtons: document.querySelectorAll('.share-btn'),
        startChatBtn: document.getElementById('start-chat')
    };

    // =========================================================================
    // STATE VARIABLES
    // =========================================================================

    let carouselInterval = null;
    let currentCarouselIndex = 0;
    let isCarouselPaused = false;

    // =========================================================================
    // INITIALIZATION
    // =========================================================================

    /**
     * Initialize all functionality
     */
    function init() {
        setupMobileNavigation();
        setupNewsletterForms();
        setupContactForm();
        setupSearchFunctionality();
        setupServiceFiltering();
        setupNewsFiltering();
        setupCarousel();
        setupFAQAccordion();
        setupTextToSpeech();
        setupSocialSharing();
        setupLiveChat();
        setupFormValidation();
        setupSmoothScrolling();
        
        console.log('✅ Community Wellbeing Hub initialized');
    }

    // =========================================================================
    // MOBILE NAVIGATION
    // =========================================================================

    /**
     * Setup mobile navigation toggle and close behaviors
     */
    function setupMobileNavigation() {
        if (!elements.navToggle || !elements.mainNav) {
            console.log('⚠️ Nav toggle or main nav not found');
            return;
        }

        console.log('✅ Mobile navigation setup started');

        // Toggle button click
        elements.navToggle.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            toggleMobileNav();
        });
        
        // Close nav when clicking a link
        var navLinks = elements.mainNav.querySelectorAll('a');
        navLinks.forEach(function(link) {
            link.addEventListener('click', function() {
                if (window.innerWidth < 768) {
                    closeMobileNav();
                }
            });
        });

        // Close nav when clicking outside
        document.addEventListener('click', function(e) {
            if (window.innerWidth < 768 && 
                elements.mainNav.classList.contains('is-open') &&
                !elements.mainNav.contains(e.target) &&
                !elements.navToggle.contains(e.target)) {
                closeMobileNav();
            }
        });

        // Close nav on escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && elements.mainNav.classList.contains('is-open')) {
                closeMobileNav();
                elements.navToggle.focus();
            }
        });

        // Handle window resize
        window.addEventListener('resize', debounce(function() {
            if (window.innerWidth >= 768) {
                closeMobileNav();
            }
        }, 250));

        console.log('✅ Mobile navigation setup complete');
    }

    /**
     * Toggle mobile navigation open/closed
     */
    function toggleMobileNav() {
        var isOpen = elements.mainNav.classList.contains('is-open');
        
        if (isOpen) {
            closeMobileNav();
        } else {
            openMobileNav();
        }
    }

    /**
     * Open mobile navigation
     */
    function openMobileNav() {
        elements.mainNav.classList.add('is-open');
        elements.navToggle.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
        
        // Focus first link
        var firstLink = elements.mainNav.querySelector('a');
        if (firstLink) {
            setTimeout(function() { firstLink.focus(); }, 100);
        }
        
        console.log('📱 Mobile nav opened');
    }

    /**
     * Close mobile navigation
     */
    function closeMobileNav() {
        elements.mainNav.classList.remove('is-open');
        elements.navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        
        console.log('📱 Mobile nav closed');
    }

    // =========================================================================
    // NEWSLETTER FORMS
    // =========================================================================

    /**
     * Setup newsletter form submission handlers
     */
    function setupNewsletterForms() {
        if (!elements.newsletterForms.length) return;

        elements.newsletterForms.forEach(form => {
            form.addEventListener('submit', handleNewsletterSubmit);
        });
    }

    /**
     * Handle newsletter form submission
     * @param {Event} e - Submit event
     */
    function handleNewsletterSubmit(e) {
        e.preventDefault();
        
        const form = e.target;
        const emailInput = form.querySelector('[type="email"]');
        const email = emailInput.value.trim();

        if (!isValidEmail(email)) {
            showNotification('Please enter a valid email address', 'error');
            emailInput.focus();
            return;
        }

        showNotification('Subscribing...', 'info');
        
        // Simulate API call
        setTimeout(() => {
            showNotification('Successfully subscribed! Check your email for confirmation.', 'success');
            form.reset();
        }, 1000);
    }

    // =========================================================================
    // CONTACT FORM (with EmailJS)
    // =========================================================================

    /**
     * Setup contact form handler
     */
    function setupContactForm() {
        if (!elements.contactForm) return;

        elements.contactForm.addEventListener('submit', handleContactSubmit);
    }

    /**
     * Handle contact form submission with EmailJS
     * @param {Event} e - Submit event
     */
    function handleContactSubmit(e) {
        e.preventDefault();
        
        const form = e.target;
        const formData = new FormData(form);
        
        // Validate all required fields
        const requiredFields = form.querySelectorAll('[required]');
        let isValid = true;
        
        requiredFields.forEach(field => {
            if (!validateField(field)) {
                isValid = false;
            }
        });

        if (!isValid) {
            showNotification('Please fill in all required fields correctly', 'error');
            return;
        }

        // Show loading state on submit button
        const submitBtn = form.querySelector('[type="submit"]');
        const originalBtnContent = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = `
            <svg class="spinner" width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" fill="none" opacity="0.25"/>
                <path d="M12 2 A 10 10 0 0 1 22 12" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/>
            </svg>
            Sending...
        `;
        addSpinnerStyles();

        // Prepare contact email data
        const contactEmailData = prepareContactEmailData(formData);
        
        console.log('📧 Sending contact form emails...');

        // Check if EmailJS is loaded
        if (typeof emailjs === 'undefined') {
            console.warn('⚠️ EmailJS not loaded - simulating send');
            
            // Simulate success if EmailJS not available
            setTimeout(() => {
                showNotification('Message sent successfully! We\'ll get back to you soon.', 'success');
                form.reset();
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnContent;
            }, 1500);
            return;
        }

        // Send both customer and admin emails
        Promise.all([
            sendContactCustomerEmail(contactEmailData),
            sendContactAdminEmail(contactEmailData)
        ])
        .then(([customerResponse, adminResponse]) => {
            console.log('✅ Contact emails sent successfully');
            showNotification('Message sent successfully! We\'ll get back to you soon.', 'success');
            form.reset();
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnContent;
        })
        .catch((error) => {
            console.error('❌ Contact email failed:', error);
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnContent;
            showNotification('Message sending failed. Please try again or call us on 01234 567890.', 'error');
        });
    }

    /**
     * Prepare contact form data for email templates
     * @param {FormData} formData - Form data
     * @returns {Object} Formatted email data
     */
    function prepareContactEmailData(formData) {
        const firstName = formData.get('firstName') || '';
        const lastName = formData.get('lastName') || '';
        const email = formData.get('email') || '';
        const phone = formData.get('phone') || '';
        const subject = formData.get('subject') || '';
        const message = formData.get('message') || '';

        // Get readable subject text from dropdown
        const subjectElement = document.getElementById('contact-subject');
        const subjectText = subjectElement && subjectElement.selectedIndex > 0
            ? subjectElement.options[subjectElement.selectedIndex].text
            : subject;

        // Submission timestamp
        const submissionDate = new Date().toLocaleString('en-GB', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        // Generate contact reference
        const reference = generateReference('CON');

        return {
            reference: reference,
            customer_name: `${firstName} ${lastName}`.trim(),
            customer_email: email,
            customer_phone: phone || 'Not provided',
            subject: subjectText,
            message: message,
            submission_date: submissionDate,
            to_email: 'coventrycommunitywellbeing@gmail.com'
        };
    }

    /**
     * Send confirmation email to contact form customer
     * @param {Object} emailData - Email data
     * @returns {Promise} EmailJS send promise
     */
    function sendContactCustomerEmail(emailData) {
        console.log('📤 Sending contact customer email to:', emailData.customer_email);
        
        return emailjs.send(
            'service_unfuo6d',
            'template_7efdo0u',
            emailData,
            'H20mIQyjRkQjvB-Je'
        )
        .then(response => {
            console.log('✅ Contact customer email sent!', response);
            return response;
        })
        .catch(error => {
            console.error('❌ Contact customer email failed:', error);
            throw error;
        });
    }

    /**
     * Send notification email to admin for contact form
     * @param {Object} emailData - Email data
     * @returns {Promise} EmailJS send promise
     */
    function sendContactAdminEmail(emailData) {
        console.log('📤 Sending contact admin email to:', emailData.to_email);
        
        return emailjs.send(
            'service_unfuo6d',
            'template_y74zfmr',
            emailData,
            'H20mIQyjRkQjvB-Je'
        )
        .then(response => {
            console.log('✅ Contact admin email sent!', response);
            return response;
        })
        .catch(error => {
            console.error('❌ Contact admin email failed:', error);
            throw error;
        });
    }

    // =========================================================================
    // SEARCH FUNCTIONALITY
    // =========================================================================

    /**
     * Setup search input handlers
     */
    function setupSearchFunctionality() {
        if (!elements.searchInputs.length) return;

        elements.searchInputs.forEach(input => {
            const searchBtn = input.parentElement.querySelector('.search-btn');
            
            // Search on button click
            if (searchBtn) {
                searchBtn.addEventListener('click', () => performSearch(input));
            }

            // Search on Enter key
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    performSearch(input);
                }
            });

            // Live search with debounce
            input.addEventListener('input', debounce(() => {
                if (input.value.length >= 3) {
                    performSearch(input);
                } else if (input.value.length === 0) {
                    resetSearch();
                }
            }, 500));
        });
    }

    /**
     * Perform search based on current page
     * @param {HTMLElement} input - Search input element
     */
    function performSearch(input) {
        const query = input.value.trim().toLowerCase();
        
        if (query.length === 0) {
            showNotification('Please enter a search term', 'warning');
            return;
        }

        if (window.location.pathname.includes('services')) {
            searchServices(query);
        } else if (window.location.pathname.includes('news')) {
            searchNews(query);
        } else {
            showNotification(`Searching for "${query}"...`, 'info');
        }
    }

    /**
     * Reset search results - show all items
     */
    function resetSearch() {
        elements.serviceCards.forEach(card => { card.style.display = ''; });
        elements.newsCards.forEach(card => { card.style.display = ''; });
    }

    /**
     * Search through service cards
     * @param {string} query - Search query
     */
    function searchServices(query) {
        if (!elements.serviceCards.length) return;

        let visibleCount = 0;

        elements.serviceCards.forEach(card => {
            const titleEl = card.querySelector('h4');
            const descEl = card.querySelector('.service-description');
            
            const title = titleEl ? titleEl.textContent.toLowerCase() : '';
            const description = descEl ? descEl.textContent.toLowerCase() : '';
            const matches = title.includes(query) || description.includes(query);
            
            card.style.display = matches ? '' : 'none';
            if (matches) visibleCount++;
        });

        const message = visibleCount === 0 
            ? 'No services found matching your search' 
            : `Found ${visibleCount} service${visibleCount !== 1 ? 's' : ''}`;
        
        showNotification(message, visibleCount === 0 ? 'warning' : 'success');
    }

    /**
     * Search through news article cards
     * @param {string} query - Search query
     */
    function searchNews(query) {
        if (!elements.newsCards.length) return;

        let visibleCount = 0;

        elements.newsCards.forEach(card => {
            const titleEl = card.querySelector('h3');
            const contentEl = card.querySelector('p');
            
            const title = titleEl ? titleEl.textContent.toLowerCase() : '';
            const content = contentEl ? contentEl.textContent.toLowerCase() : '';
            const matches = title.includes(query) || content.includes(query);
            
            card.style.display = matches ? '' : 'none';
            if (matches) visibleCount++;
        });

        const message = visibleCount === 0 
            ? 'No articles found matching your search' 
            : `Found ${visibleCount} article${visibleCount !== 1 ? 's' : ''}`;
        
        showNotification(message, visibleCount === 0 ? 'warning' : 'success');
    }

    // =========================================================================
    // SERVICE FILTERING
    // =========================================================================

    /**
     * Setup service category filter buttons
     */
    function setupServiceFiltering() {
        if (!elements.filterButtons.length || !elements.serviceCards.length) return;

        elements.filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const category = btn.dataset.category;
                filterServices(category);
                
                elements.filterButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
    }

    /**
     * Filter services by category
     * @param {string} category - Category to filter by
     */
    function filterServices(category) {
        let visibleCount = 0;

        elements.serviceCards.forEach(card => {
            const cardCategories = card.dataset.category ? card.dataset.category.split(' ') : [];
            const shouldShow = category === 'all' || cardCategories.includes(category);
            
            card.style.display = shouldShow ? '' : 'none';
            if (shouldShow) visibleCount++;
        });

        announceToScreenReader(`Showing ${visibleCount} services`);
    }

    // =========================================================================
    // NEWS FILTERING
    // =========================================================================

    /**
     * Setup news category and date filter dropdowns
     */
    function setupNewsFiltering() {
        const categorySelect = document.getElementById('news-category');
        const dateSelect = document.getElementById('news-date');

        if (!categorySelect || !elements.newsCards.length) return;

        categorySelect.addEventListener('change', filterNews);
        if (dateSelect) {
            dateSelect.addEventListener('change', filterNews);
        }
    }

    /**
     * Filter news articles by selected category
     */
    function filterNews() {
        const categorySelect = document.getElementById('news-category');
        const selectedCategory = categorySelect ? categorySelect.value : 'all';
        
        let visibleCount = 0;

        elements.newsCards.forEach(card => {
            const cardCategory = card.dataset.category;
            const shouldShow = selectedCategory === 'all' || cardCategory === selectedCategory;
            
            card.style.display = shouldShow ? '' : 'none';
            if (shouldShow) visibleCount++;
        });

        announceToScreenReader(`Showing ${visibleCount} articles`);
    }

    // =========================================================================
    // NEWS CAROUSEL
    // =========================================================================

    /**
     * Setup news carousel with autoplay and controls
     */
    function setupCarousel() {
        if (!elements.carousel) return;

        const slides = elements.carousel.querySelectorAll('.news-card');
        if (slides.length <= 1) return;

        // Navigation buttons
        if (elements.carouselPrev) {
            elements.carouselPrev.addEventListener('click', () => showPreviousSlide(slides));
        }

        if (elements.carouselNext) {
            elements.carouselNext.addEventListener('click', () => showNextSlide(slides));
        }

        // Pause button
        if (elements.carouselPause) {
            elements.carouselPause.addEventListener('click', toggleCarouselAutoplay);
        }

        // Start autoplay
        startCarouselAutoplay(slides);

        // Pause on hover
        elements.carousel.addEventListener('mouseenter', pauseCarousel);
        elements.carousel.addEventListener('mouseleave', () => {
            if (!isCarouselPaused) {
                startCarouselAutoplay(slides);
            }
        });

        // Keyboard navigation
        elements.carousel.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') showPreviousSlide(slides);
            else if (e.key === 'ArrowRight') showNextSlide(slides);
        });
    }

    function showPreviousSlide(slides) {
        currentCarouselIndex = (currentCarouselIndex - 1 + slides.length) % slides.length;
        updateCarousel(slides);
    }

    function showNextSlide(slides) {
        currentCarouselIndex = (currentCarouselIndex + 1) % slides.length;
        updateCarousel(slides);
    }

    function updateCarousel(slides) {
        slides.forEach((slide, index) => {
            slide.style.display = index === currentCarouselIndex ? 'block' : 'none';
        });
    }

    function startCarouselAutoplay(slides) {
        stopCarouselAutoplay();
        carouselInterval = setInterval(() => showNextSlide(slides), 5000);
    }

    function stopCarouselAutoplay() {
        if (carouselInterval) {
            clearInterval(carouselInterval);
            carouselInterval = null;
        }
    }

    function pauseCarousel() {
        stopCarouselAutoplay();
    }

    function toggleCarouselAutoplay() {
        isCarouselPaused = !isCarouselPaused;
        
        if (elements.carouselPause) {
            elements.carouselPause.textContent = isCarouselPaused ? 'Play' : 'Pause';
            elements.carouselPause.setAttribute('aria-label', 
                isCarouselPaused ? 'Resume automatic rotation' : 'Pause automatic rotation');
        }

        if (!isCarouselPaused) {
            const slides = elements.carousel.querySelectorAll('.news-card');
            startCarouselAutoplay(slides);
        } else {
            stopCarouselAutoplay();
        }
    }

    // =========================================================================
    // FAQ ACCORDION
    // =========================================================================

    /**
     * Setup FAQ accordion with screen reader announcements
     */
    function setupFAQAccordion() {
        if (!elements.faqItems.length) return;

        elements.faqItems.forEach(item => {
            const summary = item.querySelector('summary');
            
            if (summary) {
                summary.addEventListener('click', () => {
                    setTimeout(() => {
                        const isOpen = item.hasAttribute('open');
                        const questionEl = summary.querySelector('h3');
                        const question = questionEl ? questionEl.textContent : 'Question';
                        announceToScreenReader(`${question} ${isOpen ? 'expanded' : 'collapsed'}`);
                    }, 100);
                });
            }
        });
    }

    // =========================================================================
    // TEXT-TO-SPEECH
    // =========================================================================

    /**
     * Setup text-to-speech for featured articles
     */
    function setupTextToSpeech() {
        if (!elements.textToSpeechBtn) return;
        
        if (!('speechSynthesis' in window)) {
            elements.textToSpeechBtn.style.display = 'none';
            return;
        }

        elements.textToSpeechBtn.addEventListener('click', handleTextToSpeech);
    }

    /**
     * Handle text-to-speech toggle
     */
    function handleTextToSpeech() {
        const article = document.querySelector('.story-featured');
        if (!article) return;

        // If currently speaking, stop
        if (window.speechSynthesis.speaking) {
            window.speechSynthesis.cancel();
            resetTextToSpeechButton();
            return;
        }

        const titleEl = article.querySelector('h3');
        const paragraphs = article.querySelectorAll('p');
        
        const title = titleEl ? titleEl.textContent : '';
        const content = Array.from(paragraphs).map(p => p.textContent).join(' ');
        const text = `${title}. ${content}`;

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        utterance.pitch = 1;
        utterance.volume = 1;

        // Update button to show "Stop" state
        elements.textToSpeechBtn.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="btn-icon" aria-hidden="true">
                <path d="M6 6h4v12H6V6zm8 0h4v12h-4V6z"/>
            </svg>
            Stop Reading
        `;

        utterance.onend = resetTextToSpeechButton;
        utterance.onerror = resetTextToSpeechButton;

        window.speechSynthesis.speak(utterance);
    }

    /**
     * Reset text-to-speech button to default state
     */
    function resetTextToSpeechButton() {
        if (elements.textToSpeechBtn) {
            elements.textToSpeechBtn.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="btn-icon" aria-hidden="true">
                    <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
                </svg>
                Listen to Article
            `;
        }
    }

    // =========================================================================
    // SOCIAL SHARING
    // =========================================================================

    /**
     * Setup social sharing buttons
     */
    function setupSocialSharing() {
        if (!elements.shareButtons.length) return;

        elements.shareButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const ariaLabel = btn.getAttribute('aria-label') || '';
                const words = ariaLabel.split(' ');
                const platform = words.length >= 3 ? words[2].toLowerCase() : '';
                const url = window.location.href;
                const title = document.title;

                if (platform) {
                    shareContent(platform, url, title);
                }
            });
        });
    }

    /**
     * Open share dialog for specified platform
     * @param {string} platform - Social platform name
     * @param {string} url - URL to share
     * @param {string} title - Title to share
     */
    function shareContent(platform, url, title) {
        const encodedUrl = encodeURIComponent(url);
        const encodedTitle = encodeURIComponent(title);
        let shareUrl = '';

        switch(platform) {
            case 'facebook':
                shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
                break;
            case 'twitter':
                shareUrl = `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`;
                break;
            case 'linkedin':
                shareUrl = `https://www.linkedin.com/shareArticle?mini=true&url=${encodedUrl}&title=${encodedTitle}`;
                break;
            case 'email':
                shareUrl = `mailto:?subject=${encodedTitle}&body=Check out this article: ${encodedUrl}`;
                break;
            default:
                console.warn('Unknown share platform:', platform);
                return;
        }

        if (platform === 'email') {
            window.location.href = shareUrl;
        } else {
            window.open(shareUrl, '_blank', 'width=600,height=400');
        }
    }

    // =========================================================================
    // LIVE CHAT
    // =========================================================================

    /**
     * Setup live chat button
     */
    function setupLiveChat() {
        if (!elements.startChatBtn) return;

        elements.startChatBtn.addEventListener('click', () => {
            showNotification('Live chat is currently unavailable. Please use the contact form or call us on 01234 567890.', 'info');
        });
    }

    // =========================================================================
    // FORM VALIDATION
    // =========================================================================

    /**
     * Setup real-time form validation on all forms
     */
    function setupFormValidation() {
        const forms = document.querySelectorAll('form');
        
        forms.forEach(form => {
            const inputs = form.querySelectorAll('input, textarea, select');
            
            inputs.forEach(input => {
                // Validate on blur
                input.addEventListener('blur', () => validateField(input));
                
                // Clear error on input
                input.addEventListener('input', () => {
                    if (input.classList.contains('error')) {
                        clearFieldError(input);
                    }
                });
            });
        });
    }

    /**
     * Validate a single form field
     * @param {HTMLElement} field - Form field to validate
     * @returns {boolean} Whether the field is valid
     */
    function validateField(field) {
        const value = field.value.trim();
        const type = field.type;
        const required = field.hasAttribute('required');
        
        clearFieldError(field);

        // Required check
        if (required && !value) {
            showFieldError(field, 'This field is required');
            return false;
        }

        // Skip further validation if empty and not required
        if (!value) return true;

        // Email format
        if (type === 'email' && !isValidEmail(value)) {
            showFieldError(field, 'Please enter a valid email address');
            return false;
        }

        // Phone format
        if (type === 'tel' && !isValidPhone(value)) {
            showFieldError(field, 'Please enter a valid phone number');
            return false;
        }

        // Future date check for booking
        if (type === 'date') {
            const selectedDate = new Date(value);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (field.id === 'booking-date' && selectedDate < today) {
                showFieldError(field, 'Please select a future date');
                return false;
            }
        }

        return true;
    }

    /**
     * Show error message on a form field
     * @param {HTMLElement} field - Form field
     * @param {string} message - Error message
     */
    function showFieldError(field, message) {
        field.classList.add('error');
        field.setAttribute('aria-invalid', 'true');
        
        const formGroup = field.closest('.form-group');
        if (formGroup) {
            formGroup.classList.add('has-error');
            const errorMessage = formGroup.querySelector('.error-message');
            if (errorMessage) {
                errorMessage.textContent = message;
                errorMessage.style.display = 'block';
            }
        }
    }

    /**
     * Clear error message from a form field
     * @param {HTMLElement} field - Form field
     */
    function clearFieldError(field) {
        field.classList.remove('error');
        field.removeAttribute('aria-invalid');
        
        const formGroup = field.closest('.form-group');
        if (formGroup) {
            formGroup.classList.remove('has-error');
            const errorMessage = formGroup.querySelector('.error-message');
            if (errorMessage) {
                errorMessage.textContent = '';
                errorMessage.style.display = 'none';
            }
        }
    }

    // =========================================================================
    // SMOOTH SCROLLING
    // =========================================================================

    /**
     * Setup smooth scrolling for anchor links
     */
    function setupSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                const href = this.getAttribute('href');
                if (href === '#') return;
                
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    
                    const headerOffset = 80;
                    const elementPosition = target.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                    window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                    });

                    target.setAttribute('tabindex', '-1');
                    target.focus();
                }
            });
        });
    }

    // =========================================================================
    // UTILITY FUNCTIONS
    // =========================================================================

    /**
     * Validate email address format
     */
    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    /**
     * Validate UK phone number format
     */
    function isValidPhone(phone) {
        return /^[\d\s\-\+\(\)]{10,}$/.test(phone);
    }

    /**
     * Generate unique reference number
     * @param {string} prefix - Reference prefix (e.g., 'CON', 'CWH')
     * @returns {string} Generated reference
     */
    function generateReference(prefix) {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let reference = prefix + '-';
        for (let i = 0; i < 6; i++) {
            reference += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return reference;
    }

    /**
     * Debounce function calls
     * @param {Function} func - Function to debounce
     * @param {number} wait - Wait time in ms
     * @returns {Function} Debounced function
     */
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * Add spinner CSS animation if not present
     */
    function addSpinnerStyles() {
        if (!document.getElementById('spinner-styles')) {
            const style = document.createElement('style');
            style.id = 'spinner-styles';
            style.textContent = `
                @keyframes spin { to { transform: rotate(360deg); } }
                .spinner { animation: spin 1s linear infinite; }
            `;
            document.head.appendChild(style);
        }
    }

    /**
     * Show toast notification
     * @param {string} message - Notification message
     * @param {string} type - Type: success, error, warning, info
     */
    function showNotification(message, type = 'info') {
        // Remove existing notification
        const existing = document.querySelector('.notification');
        if (existing) existing.remove();

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.setAttribute('role', 'alert');
        notification.setAttribute('aria-live', 'polite');
        
        const icons = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' };
        const icon = icons[type] || icons.info;

        notification.innerHTML = `
            <span class="notification-icon">${icon}</span>
            <span class="notification-message">${message}</span>
            <button class="notification-close" aria-label="Close notification">&times;</button>
        `;

        addNotificationStyles();
        document.body.appendChild(notification);

        // Close button
        const closeBtn = notification.querySelector('.notification-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => removeNotification(notification));
        }

        // Auto-remove after 5 seconds
        setTimeout(() => removeNotification(notification), 5000);
    }

    /**
     * Remove notification with animation
     */
    function removeNotification(notification) {
        if (!notification || !notification.parentNode) return;
        
        notification.style.animation = 'slideOut 0.3s ease forwards';
        setTimeout(() => {
            if (notification.parentNode) notification.remove();
        }, 300);
    }

    /**
     * Add notification CSS styles if not present
     */
    function addNotificationStyles() {
        if (document.getElementById('notification-styles')) return;

        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            .notification {
                position: fixed; top: 20px; right: 20px; max-width: 400px;
                padding: 1rem 1.5rem; background-color: white; border-radius: 0.5rem;
                box-shadow: 0 10px 15px rgba(0,0,0,0.1); display: flex;
                align-items: center; gap: 0.75rem; z-index: 9999;
                animation: slideIn 0.3s ease;
            }
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
            .notification-success { border-left: 4px solid #2E7D32; }
            .notification-error { border-left: 4px solid #C62828; }
            .notification-warning { border-left: 4px solid #F57C00; }
            .notification-info { border-left: 4px solid #0277BD; }
            .notification-icon { font-size: 1.5rem; font-weight: bold; flex-shrink: 0; }
            .notification-success .notification-icon { color: #2E7D32; }
            .notification-error .notification-icon { color: #C62828; }
            .notification-warning .notification-icon { color: #F57C00; }
            .notification-info .notification-icon { color: #0277BD; }
            .notification-message { flex: 1; line-height: 1.4; }
            .notification-close {
                background: none; border: none; font-size: 1.5rem;
                cursor: pointer; padding: 0; line-height: 1; color: #666; flex-shrink: 0;
            }
            .notification-close:hover { color: #333; }
        `;
        document.head.appendChild(style);
    }

    /**
     * Announce message to screen readers
     */
    function announceToScreenReader(message) {
        const announcement = document.createElement('div');
        announcement.setAttribute('role', 'status');
        announcement.setAttribute('aria-live', 'polite');
        announcement.className = 'sr-only';
        announcement.textContent = message;
        
        document.body.appendChild(announcement);
        setTimeout(() => announcement.remove(), 1000);
    }

    // =========================================================================
    // START
    // =========================================================================

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();