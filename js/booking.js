/**
 * Community Wellbeing Hub - Booking JavaScript
 * 
 * Handles the multi-step booking form:
 * - Step navigation with progress indicator
 * - Service selection and population
 * - Date/time availability checking
 * - Form validation
 * - Booking summary generation
 * - Email notifications via EmailJS
 * - Draft saving/loading via localStorage
 * 
 * @author Community Wellbeing Hub
 * @version 1.2.0
 */

(function() {
    'use strict';

    // =========================================================================
    // STATE
    // =========================================================================

    let currentStep = 1;

    // =========================================================================
    // DOM ELEMENTS
    // =========================================================================

    const elements = {
        form: document.getElementById('booking-form'),
        steps: document.querySelectorAll('.form-step'),
        progressSteps: document.querySelectorAll('.progress-steps .step'),
        bookingType: document.getElementById('booking-type'),
        serviceGroup: document.getElementById('service-group'),
        serviceSelect: document.getElementById('service-select'),
        serviceInfo: document.getElementById('service-info'),
        bookingDate: document.getElementById('booking-date'),
        bookingTime: document.getElementById('booking-time'),
        alternativeDate: document.getElementById('alternative-date'),
        availabilityIndicator: document.querySelector('.availability-indicator'),
        summaryElements: {
            type: document.getElementById('summary-type'),
            service: document.getElementById('summary-service'),
            date: document.getElementById('summary-date'),
            time: document.getElementById('summary-time'),
            altDate: document.getElementById('summary-alt-date'),
            name: document.getElementById('summary-name'),
            email: document.getElementById('summary-email'),
            phone: document.getElementById('summary-phone'),
            accessibility: document.getElementById('summary-accessibility'),
            requirements: document.getElementById('summary-requirements')
        },
        saveDraftBtn: document.getElementById('save-draft'),
        successModal: document.getElementById('success-modal'),
        confirmationEmail: document.getElementById('confirmation-email'),
        bookingReference: document.getElementById('booking-reference'),
        printConfirmationBtn: document.getElementById('print-confirmation')
    };

    // =========================================================================
    // SERVICE OPTIONS
    // =========================================================================

    const serviceOptions = {
        health: [
            { value: 'gp', label: 'GP Consultation', info: 'Book a 15-minute consultation with a general practitioner.' },
            { value: 'screening', label: 'Health Screening', info: 'Blood pressure, cholesterol, and BMI assessment.' },
            { value: 'vaccination', label: 'Vaccination', info: 'Flu jabs and routine vaccinations.' },
            { value: 'mentalhealth', label: 'Mental Health Consultation', info: 'Confidential session with a mental health professional.' }
        ],
        event: [
            { value: 'workshop', label: 'Workshop', info: 'Educational and skill-building workshops.' },
            { value: 'social', label: 'Social Event', info: 'Community gatherings and social activities.' },
            { value: 'wellness', label: 'Wellness Session', info: 'Health and wellness focused events.' }
        ],
        activity: [
            { value: 'yoga', label: 'Yoga Class', info: 'Gentle yoga suitable for all levels.' },
            { value: 'tai-chi', label: 'Tai Chi', info: 'Traditional tai chi for balance and relaxation.' },
            { value: 'fitness', label: 'Fitness Class', info: 'Aerobics and strength training.' },
            { value: 'walking', label: 'Walking Group', info: 'Guided walks. All fitness levels welcome.' }
        ],
        counseling: [
            { value: 'individual', label: 'Individual Counseling', info: '50-minute confidential session.' },
            { value: 'couples', label: 'Couples Counseling', info: 'Relationship counseling.' },
            { value: 'family', label: 'Family Counseling', info: 'Family therapy sessions.' },
            { value: 'group', label: 'Group Support', info: 'Peer support groups.' }
        ],
        workshop: [
            { value: 'digital', label: 'Digital Skills', info: 'Basic computer and internet skills.' },
            { value: 'nutrition', label: 'Nutrition Workshop', info: 'Healthy eating and meal planning.' },
            { value: 'parenting', label: 'Parenting Skills', info: 'Support and guidance for parents.' },
            { value: 'crafts', label: 'Arts & Crafts', info: 'Creative workshops in various crafts.' }
        ]
    };

    // =========================================================================
    // INITIALIZATION
    // =========================================================================

    function init() {
        console.log('📋 Booking.js: Starting initialization...');
        
        if (!elements.form) {
            console.log('📋 Booking.js: No booking form found on this page - skipping');
            return;
        }

        console.log('📋 Booking.js: Booking form found!');
        
        // Check if EmailJS is available
        if (typeof emailjs !== 'undefined') {
            console.log('📋 Booking.js: ✅ EmailJS is available');
        } else {
            console.warn('📋 Booking.js: ⚠️ EmailJS is NOT available - emails will be simulated');
        }

        setupEventListeners();
        setMinimumDate();
        loadDraftIfExists();
        
        console.log('📋 Booking.js: ✅ Booking system fully initialized');
    }

    // =========================================================================
    // EVENT LISTENERS
    // =========================================================================

    function setupEventListeners() {
        // Booking type dropdown
        if (elements.bookingType) {
            elements.bookingType.addEventListener('change', handleBookingTypeChange);
        }

        // Service dropdown
        if (elements.serviceSelect) {
            elements.serviceSelect.addEventListener('change', handleServiceChange);
        }

        // Date and time
        if (elements.bookingDate) {
            elements.bookingDate.addEventListener('change', checkAvailability);
        }
        if (elements.bookingTime) {
            elements.bookingTime.addEventListener('change', checkAvailability);
        }

        // Next step buttons
        elements.form.querySelectorAll('[data-next-step]').forEach(function(btn) {
            btn.addEventListener('click', function() {
                var nextStep = parseInt(this.dataset.nextStep);
                console.log('📋 Next button clicked → Step', nextStep);
                if (validateCurrentStep()) {
                    goToStep(nextStep);
                }
            });
        });

        // Previous step buttons
        elements.form.querySelectorAll('[data-prev-step]').forEach(function(btn) {
            btn.addEventListener('click', function() {
                var prevStep = parseInt(this.dataset.prevStep);
                console.log('📋 Previous button clicked → Step', prevStep);
                goToStep(prevStep);
            });
        });

        // Form submit - THIS IS THE KEY EVENT
        elements.form.addEventListener('submit', function(e) {
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            console.log('📋 FORM SUBMIT EVENT TRIGGERED');
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            handleFormSubmit(e);
        });

        // Save draft
        if (elements.saveDraftBtn) {
            elements.saveDraftBtn.addEventListener('click', saveDraft);
        }

        // Print confirmation
        if (elements.printConfirmationBtn) {
            elements.printConfirmationBtn.addEventListener('click', function() {
                window.print();
            });
        }

        // Real-time validation on blur
        elements.form.querySelectorAll('input, select, textarea').forEach(function(input) {
            input.addEventListener('blur', function() {
                if (this.value) validateField(this);
            });
        });

        console.log('📋 Booking.js: All event listeners attached');
    }

    // =========================================================================
    // BOOKING TYPE & SERVICE
    // =========================================================================

    function handleBookingTypeChange(e) {
        var type = e.target.value;
        
        if (!type) {
            if (elements.serviceGroup) elements.serviceGroup.setAttribute('hidden', '');
            if (elements.serviceInfo) elements.serviceInfo.innerHTML = '<p>Select a service type to see more information.</p>';
            return;
        }

        populateServiceOptions(type);
        if (elements.serviceGroup) elements.serviceGroup.removeAttribute('hidden');
        updateServiceInfo(type);
    }

    function populateServiceOptions(type) {
        var options = serviceOptions[type] || [];
        var html = '<option value="">Choose a service...</option>';
        
        options.forEach(function(option) {
            html += '<option value="' + option.value + '">' + option.label + '</option>';
        });
        
        if (elements.serviceSelect) elements.serviceSelect.innerHTML = html;
    }

    function handleServiceChange(e) {
        var type = elements.bookingType ? elements.bookingType.value : '';
        var serviceValue = e.target.value;
        
        if (!serviceValue || !elements.serviceInfo) return;
        
        var options = serviceOptions[type] || [];
        var service = null;
        
        for (var i = 0; i < options.length; i++) {
            if (options[i].value === serviceValue) {
                service = options[i];
                break;
            }
        }
        
        if (service) {
            elements.serviceInfo.innerHTML = '<div class="info-box"><h4>' + service.label + '</h4><p>' + service.info + '</p></div>';
        }
    }

    function updateServiceInfo(type) {
        if (!elements.serviceInfo) return;

        var infoTexts = {
            health: 'Professional medical care and advice from qualified healthcare professionals.',
            event: 'Community events designed to be inclusive and welcoming to all.',
            activity: 'Activity classes promoting physical health and wellbeing for all fitness levels.',
            counseling: 'Professional, confidential counseling with qualified therapists.',
            workshop: 'Educational workshops to learn new skills. Materials and refreshments provided.'
        };

        elements.serviceInfo.innerHTML = '<p>' + (infoTexts[type] || 'Select a specific service for details.') + '</p>';
    }

    // =========================================================================
    // DATE & TIME
    // =========================================================================

    function setMinimumDate() {
        if (!elements.bookingDate) return;

        var minDate = new Date();
        minDate.setDate(minDate.getDate() + 2);
        var minDateStr = minDate.toISOString().split('T')[0];

        var maxDate = new Date();
        maxDate.setMonth(maxDate.getMonth() + 3);
        var maxDateStr = maxDate.toISOString().split('T')[0];

        elements.bookingDate.setAttribute('min', minDateStr);
        elements.bookingDate.setAttribute('max', maxDateStr);

        if (elements.alternativeDate) {
            elements.alternativeDate.setAttribute('min', minDateStr);
            elements.alternativeDate.setAttribute('max', maxDateStr);
        }
    }

    function checkAvailability() {
        if (!elements.availabilityIndicator) return;
        if (!elements.bookingDate || !elements.bookingTime) return;
        if (!elements.bookingDate.value || !elements.bookingTime.value) return;

        var msg = elements.availabilityIndicator.querySelector('.availability-message');
        if (!msg) {
            elements.availabilityIndicator.innerHTML = '<p class="availability-message"></p>';
            msg = elements.availabilityIndicator.querySelector('.availability-message');
        }

        msg.textContent = 'Checking availability...';
        msg.style.color = '#757575';

        setTimeout(function() {
            var isAvailable = Math.random() > 0.3;
            msg.textContent = isAvailable 
                ? '✓ This time slot is available' 
                : '✗ Not available. Please select another time.';
            msg.style.color = isAvailable ? '#2E7D32' : '#C62828';
        }, 1000);
    }

    // =========================================================================
    // STEP NAVIGATION
    // =========================================================================

    function goToStep(stepNumber) {
        if (stepNumber > currentStep && !validateCurrentStep()) return;

        // Hide all steps
        elements.steps.forEach(function(step) {
            step.setAttribute('hidden', '');
        });

        // Show target step
        var targetStep = document.getElementById('step-' + stepNumber);
        if (targetStep) {
            targetStep.removeAttribute('hidden');
            targetStep.scrollIntoView({ behavior: 'smooth', block: 'start' });
            
            var firstInput = targetStep.querySelector('input, select, textarea');
            if (firstInput) {
                setTimeout(function() { firstInput.focus(); }, 300);
            }
        }

        // Update progress
        updateProgressIndicator(stepNumber);

        // Build summary on step 4
        if (stepNumber === 4) updateBookingSummary();

        currentStep = stepNumber;
        console.log('📋 Now on Step', currentStep);
    }

    function updateProgressIndicator(stepNumber) {
        elements.progressSteps.forEach(function(step, index) {
            var stepNum = index + 1;
            step.classList.remove('active', 'completed');
            step.removeAttribute('aria-current');
            
            if (stepNum < stepNumber) {
                step.classList.add('completed');
            } else if (stepNum === stepNumber) {
                step.classList.add('active');
                step.setAttribute('aria-current', 'step');
            }
        });
    }

    // =========================================================================
    // VALIDATION
    // =========================================================================

    function validateCurrentStep() {
        var currentStepEl = document.getElementById('step-' + currentStep);
        if (!currentStepEl) return true;

        var requiredFields = currentStepEl.querySelectorAll('[required]');
        var isValid = true;

        requiredFields.forEach(function(field) {
            if (!validateField(field)) isValid = false;
        });

        if (!isValid) {
            showNotification('Please fill in all required fields correctly.', 'error');
            var firstInvalid = currentStepEl.querySelector('.error');
            if (firstInvalid) firstInvalid.focus();
        }

        return isValid;
    }

    function validateField(field) {
        var value = field.value.trim();
        var type = field.type;
        var required = field.hasAttribute('required');

        clearFieldError(field);

        if (required && !value) {
            showFieldError(field, 'This field is required');
            return false;
        }

        if (value) {
            if (type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                showFieldError(field, 'Please enter a valid email address');
                return false;
            }
            if (type === 'tel' && !/^[\d\s\-\+\(\)]{10,}$/.test(value)) {
                showFieldError(field, 'Please enter a valid phone number');
                return false;
            }
            if (type === 'date' && field.getAttribute('min')) {
                if (new Date(value) < new Date(field.getAttribute('min'))) {
                    showFieldError(field, 'Please select a date at least 2 days in advance');
                    return false;
                }
            }
        }

        return true;
    }

    function showFieldError(field, message) {
        field.classList.add('error');
        field.setAttribute('aria-invalid', 'true');
        var formGroup = field.closest('.form-group');
        if (formGroup) {
            formGroup.classList.add('has-error');
            var errorMsg = formGroup.querySelector('.error-message');
            if (errorMsg) {
                errorMsg.textContent = message;
                errorMsg.style.display = 'block';
            }
        }
    }

    function clearFieldError(field) {
        field.classList.remove('error');
        field.removeAttribute('aria-invalid');
        var formGroup = field.closest('.form-group');
        if (formGroup) {
            formGroup.classList.remove('has-error');
            var errorMsg = formGroup.querySelector('.error-message');
            if (errorMsg) {
                errorMsg.textContent = '';
                errorMsg.style.display = 'none';
            }
        }
    }

    // =========================================================================
    // BOOKING SUMMARY
    // =========================================================================

    function updateBookingSummary() {
        var s = elements.summaryElements;
        
        if (s.type && elements.bookingType && elements.bookingType.selectedIndex > 0) {
            s.type.textContent = elements.bookingType.options[elements.bookingType.selectedIndex].text;
        }
        if (s.service && elements.serviceSelect && elements.serviceSelect.selectedIndex > 0) {
            s.service.textContent = elements.serviceSelect.options[elements.serviceSelect.selectedIndex].text;
        }
        if (s.date && elements.bookingDate && elements.bookingDate.value) {
            s.date.textContent = formatDateLong(elements.bookingDate.value);
        }
        if (s.time && elements.bookingTime && elements.bookingTime.value) {
            s.time.textContent = formatTime(elements.bookingTime.value);
        }
        if (s.altDate) {
            s.altDate.textContent = (elements.alternativeDate && elements.alternativeDate.value) 
                ? formatDateLong(elements.alternativeDate.value) 
                : 'Not provided';
        }

        var firstNameEl = document.getElementById('first-name');
        var lastNameEl = document.getElementById('last-name');
        var emailEl = document.getElementById('email');
        var phoneEl = document.getElementById('phone');
        var requirementsEl = document.getElementById('special-requirements');
        var accessibilityEls = document.querySelectorAll('input[name="accessibility"]:checked');

        if (s.name && firstNameEl && lastNameEl) {
            s.name.textContent = firstNameEl.value + ' ' + lastNameEl.value;
        }
        if (s.email && emailEl) s.email.textContent = emailEl.value;
        if (s.phone && phoneEl) s.phone.textContent = phoneEl.value;
        
        if (s.accessibility) {
            if (accessibilityEls.length > 0) {
                var reqs = [];
                accessibilityEls.forEach(function(el) {
                    reqs.push(el.nextElementSibling.textContent);
                });
                s.accessibility.textContent = reqs.join(', ');
            } else {
                s.accessibility.textContent = 'None specified';
            }
        }
        if (s.requirements) {
            s.requirements.textContent = (requirementsEl && requirementsEl.value) ? requirementsEl.value : 'None specified';
        }

        console.log('📋 Booking summary updated');
    }

    // =========================================================================
    // FORM SUBMISSION - THE MAIN EVENT
    // =========================================================================

    function handleFormSubmit(e) {
        e.preventDefault();
        
        console.log('📋 handleFormSubmit called');
        console.log('📋 Current step:', currentStep);

        // Validate current step
        if (!validateCurrentStep()) {
            console.log('❌ Validation failed');
            return;
        }
        console.log('✅ Validation passed');

        // Check terms
        var termsCheckbox = document.getElementById('terms');
        if (!termsCheckbox || !termsCheckbox.checked) {
            console.log('❌ Terms not accepted');
            showNotification('Please accept the terms and conditions', 'error');
            if (termsCheckbox) showFieldError(termsCheckbox, 'You must accept the terms and conditions');
            return;
        }
        console.log('✅ Terms accepted');

        // Collect form data and submit
        var formData = new FormData(elements.form);
        console.log('✅ Form data collected');
        
        submitBooking(formData);
    }

    // =========================================================================
    // SUBMIT BOOKING WITH EMAIL
    // =========================================================================

    // =========================================================================
    // SUBMIT BOOKING WITH EMAIL - FIXED VERSION
    // =========================================================================

    function submitBooking(formData) {
        console.log('');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('📋 BOOKING SUBMISSION STARTED');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        
        // Show loading state
        var submitBtn = elements.form.querySelector('[type="submit"]');
        var originalBtnContent = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner" style="display:inline-block;width:20px;height:20px;border:3px solid rgba(255,255,255,0.3);border-top:3px solid white;border-radius:50%;animation:spin 1s linear infinite;margin-right:8px;vertical-align:middle;"></span> Sending confirmation...';
        
        // Add spinner CSS
        addSpinnerStyles();

        // Generate booking reference
        var reference = generateBookingReference();
        console.log('✅ Booking reference:', reference);
        
        // Prepare email data
        var emailData = prepareEmailData(formData, reference);
        console.log('✅ Email data prepared for customer:', emailData.customer_email);

        if (typeof emailjs === 'undefined') {
            console.warn('⚠️ EmailJS is NOT loaded - simulating success');
            setTimeout(function() {
                clearDraft();
                showSuccessModal(emailData.customer_email, reference);
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtnContent;
                showNotification('Booking recorded! (Email system unavailable)', 'warning');
            }, 1500);
            return;
        }

        console.log('✅ EmailJS is available - sending real emails...');

        // === CUSTOMER CONFIRMATION EMAIL ===
        var customerPromise = emailjs.send(
            'service_unfuo6d',
            'template_p2545to',
            emailData
        ).then(function() {
            console.log('✅ Customer confirmation email sent successfully');
        }).catch(function(error) {
            console.error('❌ Customer email failed:', error);
            throw error;
        });

        // === ADMIN NOTIFICATION EMAIL ===
        var adminPromise = emailjs.send(
            'service_unfuo6d',
            'template_2m4jlqn',                 // Your admin template
            emailData
        ).then(function() {
            console.log('✅ Admin notification email sent successfully');
        }).catch(function(error) {
            console.error('❌ Admin email failed:', error);
            throw error;
        });

        // Wait for both
        Promise.all([customerPromise, adminPromise])
        .then(function() {
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            console.log('✅ SUCCESS! Both emails sent!');
            console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            
            clearDraft();
            showSuccessModal(emailData.customer_email, reference);
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnContent;
            showNotification('Booking confirmed! Check your email for confirmation.', 'success');
        })
        .catch(function(error) {
            console.error('❌ One or both emails failed:', error);
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnContent;
            showNotification('Booking saved but email delivery had an issue. We will contact you.', 'warning');
            showSuccessModal(emailData.customer_email, reference);
        });
    }

    // =========================================================================
    // PREPARE EMAIL DATA
    // =========================================================================

    function prepareEmailData(formData, bookingRef) {
        var firstName = formData.get('firstName') || '';
        var lastName = formData.get('lastName') || '';
        var email = formData.get('email') || '';
        var phone = formData.get('phone') || '';
        var date = formData.get('date') || '';
        var time = formData.get('time') || '';
        var altDate = formData.get('alternativeDate') || '';
        var dob = formData.get('dateOfBirth') || '';
        var specialReq = formData.get('specialRequirements') || '';
        var marketing = formData.get('marketing') ? 'Yes' : 'No';
        
        // Accessibility
        var accessCheckboxes = document.querySelectorAll('input[name="accessibility"]:checked');
        var accessList = [];
        accessCheckboxes.forEach(function(cb) {
            accessList.push(cb.nextElementSibling.textContent.trim());
        });
        var accessibility = accessList.join(', ');
        
        // Readable dropdown values
        var typeEl = document.getElementById('booking-type');
        var serviceEl = document.getElementById('service-select');
        var typeName = (typeEl && typeEl.selectedIndex > 0) ? typeEl.options[typeEl.selectedIndex].text : '';
        var serviceName = (serviceEl && serviceEl.selectedIndex > 0) ? serviceEl.options[serviceEl.selectedIndex].text : '';
        
        // Timestamp
        var submissionDate = new Date().toLocaleString('en-GB', {
            year: 'numeric', month: 'long', day: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });

        return {
            booking_reference: bookingRef,
            service_type: typeName,
            service_name: serviceName,
            booking_date: date ? formatDateLong(date) : '',
            booking_time: time ? formatTime(time) : '',
            alternative_date: altDate ? formatDateLong(altDate) : 'Not provided',
            customer_name: (firstName + ' ' + lastName).trim(),
            customer_email: email,
            customer_phone: phone,
            date_of_birth: dob || 'Not provided',
            accessibility_requirements: accessibility || 'None',
            special_requirements: specialReq || 'None',
            submission_date: submissionDate,
            marketing_consent: marketing,
            to_email: 'coventrycommunitywellbeing@gmail.com'
        };
    }

    // =========================================================================
    // SUCCESS MODAL
    // =========================================================================

    function showSuccessModal(email, reference) {
        if (!elements.successModal) {
            console.log('📋 No success modal found');
            return;
        }
        
        if (elements.confirmationEmail) elements.confirmationEmail.textContent = email;
        if (elements.bookingReference) elements.bookingReference.textContent = reference;
        
        elements.successModal.removeAttribute('hidden');
        console.log('📋 Success modal displayed');
        
        var returnBtn = elements.successModal.querySelector('.btn-primary');
        if (returnBtn) returnBtn.focus();
    }

    // =========================================================================
    // DRAFT MANAGEMENT
    // =========================================================================

    function saveDraft() {
        var formData = new FormData(elements.form);
        var draftData = {};
        
        for (var pair of formData.entries()) {
            draftData[pair[0]] = pair[1];
        }
        
        draftData.currentStep = currentStep;
        draftData.timestamp = new Date().toISOString();

        try {
            localStorage.setItem('bookingDraft', JSON.stringify(draftData));
            showNotification('Draft saved successfully!', 'success');
        } catch (e) {
            showNotification('Unable to save draft.', 'error');
        }
    }

    function loadDraftIfExists() {
        try {
            var draftJson = localStorage.getItem('bookingDraft');
            if (!draftJson) return;

            var draft = JSON.parse(draftJson);
            var draftAge = Date.now() - new Date(draft.timestamp).getTime();
            
            if (draftAge > 24 * 60 * 60 * 1000) {
                clearDraft();
                return;
            }

            if (confirm('We found a saved draft. Would you like to continue from where you left off?')) {
                restoreDraft(draft);
            }
        } catch (e) {
            console.error('Error loading draft:', e);
        }
    }

    function restoreDraft(draft) {
        Object.keys(draft).forEach(function(key) {
            if (key === 'currentStep' || key === 'timestamp') return;
            var field = elements.form.querySelector('[name="' + key + '"]');
            if (field) {
                if (field.type === 'checkbox' || field.type === 'radio') {
                    field.checked = (field.value === draft[key]);
                } else {
                    field.value = draft[key];
                }
                field.dispatchEvent(new Event('change', { bubbles: true }));
            }
        });

        if (draft.currentStep) goToStep(parseInt(draft.currentStep));
        showNotification('Draft restored successfully!', 'success');
    }

    function clearDraft() {
        try { 
            localStorage.removeItem('bookingDraft'); 
            console.log('📋 Draft cleared');
        } catch (e) {}
    }

    // =========================================================================
    // UTILITY FUNCTIONS
    // =========================================================================

    function formatDateLong(dateString) {
        if (!dateString) return '';
        return new Date(dateString).toLocaleDateString('en-GB', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });
    }

    function formatTime(time) {
        if (!time) return '';
        var parts = time.split(':');
        var hour = parseInt(parts[0]);
        var minutes = parts[1];
        var ampm = hour >= 12 ? 'PM' : 'AM';
        var displayHour = hour > 12 ? hour - 12 : (hour === 0 ? 12 : hour);
        return displayHour + ':' + minutes + ' ' + ampm;
    }

    function generateBookingReference() {
        var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        var ref = 'CWH-';
        for (var i = 0; i < 8; i++) {
            ref += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return ref;
    }

    function addSpinnerStyles() {
        if (!document.getElementById('spinner-styles')) {
            var style = document.createElement('style');
            style.id = 'spinner-styles';
            style.textContent = '@keyframes spin { to { transform: rotate(360deg); } } .spinner { animation: spin 1s linear infinite; }';
            document.head.appendChild(style);
        }
    }

    function showNotification(message, type) {
        var existing = document.querySelector('.notification');
        if (existing) existing.remove();

        var notification = document.createElement('div');
        notification.className = 'notification notification-' + (type || 'info');
        notification.setAttribute('role', 'alert');
        
        var icons = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' };
        var icon = icons[type] || 'ℹ';
        
        notification.innerHTML = '<span class="notification-icon">' + icon + '</span><span class="notification-message">' + message + '</span>';

        // Add notification styles if needed
        if (!document.getElementById('notification-styles')) {
            var style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = '.notification{position:fixed;top:20px;right:20px;max-width:400px;padding:1rem 1.5rem;background:white;border-radius:0.5rem;box-shadow:0 10px 15px rgba(0,0,0,0.1);display:flex;align-items:center;gap:0.75rem;z-index:9999;animation:slideIn 0.3s ease}.notification-success{border-left:4px solid #2E7D32}.notification-error{border-left:4px solid #C62828}.notification-warning{border-left:4px solid #F57C00}.notification-info{border-left:4px solid #0277BD}.notification-icon{font-size:1.5rem;font-weight:bold}.notification-success .notification-icon{color:#2E7D32}.notification-error .notification-icon{color:#C62828}.notification-warning .notification-icon{color:#F57C00}.notification-info .notification-icon{color:#0277BD}@keyframes slideIn{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}';
            document.head.appendChild(style);
        }

        document.body.appendChild(notification);
        
        setTimeout(function() { 
            if (notification.parentNode) notification.remove(); 
        }, 5000);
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