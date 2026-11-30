/**
 * Community Wellbeing Hub - Contact Form Email (EmailJS)
 * Sends:
 *  - Admin notification email always
 *  - Optional customer copy if "Send me a copy" is checked
 */

(function () {
  'use strict';

  // ====== CONFIG (replace template IDs after you create them in EmailJS) ======
  const SERVICE_ID = 'service_unfuo6d';

  // Create these 2 templates in EmailJS and put the real IDs here:
  const TEMPLATE_ADMIN_ID = 'template_2m4jlqn';
  const TEMPLATE_COPY_ID  = 'template_p2545to';

  // Admin email (must match what you want in template settings too)
  const ADMIN_EMAIL = 'coventrycommunitywellbeing@gmail.com';

  // ====== DOM ======
  const form = document.getElementById('contact-form');

  function init() {
    if (!form) return;

    // EmailJS availability check
    if (typeof emailjs === 'undefined') {
      console.warn('⚠️ EmailJS is not available on Contact page. Check script include/order.');
    } else {
      console.log('✅ EmailJS is available on Contact page');
    }

    form.addEventListener('submit', onSubmit);

    // Clear errors on input
    form.querySelectorAll('input, select, textarea').forEach((el) => {
      el.addEventListener('input', () => clearFieldError(el));
      el.addEventListener('change', () => clearFieldError(el));
    });

    console.log('✅ Contact form handler initialized');
  }

  // ====== SUBMIT ======
  async function onSubmit(e) {
    e.preventDefault();

    // Basic validation (matches your required fields)
    const firstName = form.querySelector('#contact-first-name');
    const lastName  = form.querySelector('#contact-last-name');
    const email     = form.querySelector('#contact-email');
    const subject   = form.querySelector('#contact-subject');
    const message   = form.querySelector('#contact-message');

    let ok = true;

    ok = validateRequired(firstName, 'First name is required') && ok;
    ok = validateRequired(lastName, 'Last name is required') && ok;
    ok = validateEmail(email, 'Please enter a valid email address') && ok;
    ok = validateRequired(subject, 'Subject is required') && ok;
    ok = validateRequired(message, 'Message is required') && ok;

    if (!ok) {
      showNotification('Please fill in all required fields correctly.', 'error');
      return;
    }

    const submitBtn = form.querySelector('[type="submit"]');
    const originalBtn = submitBtn ? submitBtn.innerHTML : null;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Sending...';
    }

    try {
      if (typeof emailjs === 'undefined') {
        throw new Error('EmailJS not loaded');
      }

      const formData = new FormData(form);

      const fromName = `${formData.get('firstName') || ''} ${formData.get('lastName') || ''}`.trim();
      const fromEmail = (formData.get('email') || '').trim();
      const phone = (formData.get('phone') || '').trim();
      const subjectValue = formData.get('subject') || '';
      const subjectText = subject && subject.selectedIndex >= 0
        ? subject.options[subject.selectedIndex].text
        : subjectValue;

      const msg = (formData.get('message') || '').trim();
      const sendCopy = !!formData.get('sendCopy');

      const submissionDate = new Date().toLocaleString('en-GB', {
        year: 'numeric', month: 'long', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });

      // Parameters that templates will use
      const params = {
        admin_email: ADMIN_EMAIL,
        from_name: fromName,
        from_email: fromEmail,
        from_phone: phone || 'Not provided',
        subject: subjectText,
        message: msg,
        submission_date: submissionDate
      };

      console.log('📨 Sending contact admin email...', params);

      // Always send admin notification
      const adminPromise = emailjs.send(SERVICE_ID, TEMPLATE_ADMIN_ID, params);

      // Optionally send a copy to the sender
      let copyPromise = Promise.resolve();
      if (sendCopy) {
        console.log('📨 Sending contact copy email to sender...');
        copyPromise = emailjs.send(SERVICE_ID, TEMPLATE_COPY_ID, params);
      }

      await Promise.all([adminPromise, copyPromise]);

      showNotification('Message sent successfully. We will get back to you soon.', 'success');
      form.reset();
    } catch (err) {
      console.error('❌ Contact email sending failed:', err);
      showNotification('Message could not be sent right now. Please try again later.', 'error');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtn;
      }
    }
  }

  // ====== VALIDATION HELPERS ======
  function validateRequired(field, message) {
    if (!field) return true;
    const val = (field.value || '').trim();
    if (!val) {
      showFieldError(field, message);
      return false;
    }
    return true;
  }

  function validateEmail(field, message) {
    if (!field) return true;
    const val = (field.value || '').trim();
    if (!val) {
      showFieldError(field, 'Email is required');
      return false;
    }
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!re.test(val)) {
      showFieldError(field, message);
      return false;
    }
    return true;
  }

  function showFieldError(field, message) {
    field.classList.add('error');
    field.setAttribute('aria-invalid', 'true');

    const group = field.closest('.form-group');
    if (!group) return;

    const msg = group.querySelector('.error-message');
    if (msg) {
      msg.textContent = message;
      msg.style.display = 'block';
    }
  }

  function clearFieldError(field) {
    if (!field) return;

    field.classList.remove('error');
    field.removeAttribute('aria-invalid');

    const group = field.closest('.form-group');
    if (!group) return;

    const msg = group.querySelector('.error-message');
    if (msg) {
      msg.textContent = '';
      msg.style.display = 'none';
    }
  }

  // ====== SMALL NOTIFICATION (self-contained) ======
  function showNotification(text, type) {
    const old = document.querySelector('.notification');
    if (old) old.remove();

    const el = document.createElement('div');
    el.className = `notification notification-${type || 'info'}`;
    el.setAttribute('role', 'alert');
    el.textContent = text;

    if (!document.getElementById('contact-notification-styles')) {
      const style = document.createElement('style');
      style.id = 'contact-notification-styles';
      style.textContent = `
        .notification{position:fixed;top:20px;right:20px;max-width:420px;padding:12px 16px;background:#fff;border-radius:8px;
          box-shadow:0 10px 18px rgba(0,0,0,.15);z-index:9999;border-left:4px solid #0277BD}
        .notification-success{border-left-color:#2E7D32}
        .notification-error{border-left-color:#C62828}
      `;
      document.head.appendChild(style);
    }

    document.body.appendChild(el);
    setTimeout(() => el.remove(), 5000);
  }

  // ====== START ======
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();