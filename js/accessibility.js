/**
 * Community Wellbeing Hub - Accessibility JavaScript
 * 
 * Handles accessibility features:
 * - Font size adjustment
 * - High contrast mode
 * - Keyboard navigation enhancement
 * - Focus management
 * - Screen reader announcements
 * - Preference persistence
 * 
 * @author Community Wellbeing Hub
 * @version 1.0.0
 */

(function() {
    'use strict';

    // =========================================================================
    // STATE
    // =========================================================================

    let currentFontSize = 100;
    let isHighContrast = false;
    let isToolbarOpen = false;

    // =========================================================================
    // DOM ELEMENTS
    // =========================================================================

    const els = {
        toolbar: document.getElementById('accessibility-toolbar'),
        toggle: document.getElementById('accessibility-toggle'),
        panel: document.getElementById('accessibility-panel'),
        increaseFont: document.getElementById('increase-font'),
        decreaseFont: document.getElementById('decrease-font'),
        toggleContrast: document.getElementById('toggle-contrast')
    };

    // =========================================================================
    // INITIALIZATION
    // =========================================================================

    function init() {
        if (!els.toolbar) return;
        loadSavedPreferences();
        setupEventListeners();
        enhanceKeyboardNavigation();
        setupSkipLinks();
        console.log('✅ Accessibility features initialized');
    }

    // =========================================================================
    // EVENT LISTENERS
    // =========================================================================

    function setupEventListeners() {
        if (els.toggle) els.toggle.addEventListener('click', toggleToolbar);
        if (els.increaseFont) els.increaseFont.addEventListener('click', increaseFontSize);
        if (els.decreaseFont) els.decreaseFont.addEventListener('click', decreaseFontSize);
        if (els.toggleContrast) els.toggleContrast.addEventListener('click', toggleHighContrast);

        // Close toolbar when clicking outside
        document.addEventListener('click', (e) => {
            if (isToolbarOpen && !els.toolbar.contains(e.target)) closeToolbar();
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && isToolbarOpen) {
                closeToolbar();
                els.toggle.focus();
            }
            if (e.altKey && e.key === 'a') { e.preventDefault(); toggleToolbar(); }
            if (e.altKey && (e.key === '+' || e.key === '=')) { e.preventDefault(); increaseFontSize(); }
            if (e.altKey && e.key === '-') { e.preventDefault(); decreaseFontSize(); }
            if (e.altKey && e.key === 'c') { e.preventDefault(); toggleHighContrast(); }
        });
    }

    // =========================================================================
    // TOOLBAR
    // =========================================================================

    function toggleToolbar() {
        isToolbarOpen ? closeToolbar() : openToolbar();
    }

    function openToolbar() {
        if (els.panel) els.panel.removeAttribute('hidden');
        if (els.toggle) els.toggle.setAttribute('aria-expanded', 'true');
        isToolbarOpen = true;
        const firstBtn = els.panel ? els.panel.querySelector('button') : null;
        if (firstBtn) firstBtn.focus();
        announceToScreenReader('Accessibility toolbar opened');
    }

    function closeToolbar() {
        if (els.panel) els.panel.setAttribute('hidden', '');
        if (els.toggle) els.toggle.setAttribute('aria-expanded', 'false');
        isToolbarOpen = false;
    }

    // =========================================================================
    // FONT SIZE
    // =========================================================================

    function increaseFontSize() {
        if (currentFontSize >= 150) {
            announceToScreenReader('Maximum font size reached');
            return;
        }
        currentFontSize += 10;
        applyFontSize();
        savePreferences();
        announceToScreenReader(`Font size increased to ${currentFontSize}%`);
    }

    function decreaseFontSize() {
        if (currentFontSize <= 80) {
            announceToScreenReader('Minimum font size reached');
            return;
        }
        currentFontSize -= 10;
        applyFontSize();
        savePreferences();
        announceToScreenReader(`Font size decreased to ${currentFontSize}%`);
    }

    function applyFontSize() {
        document.documentElement.style.fontSize = `${currentFontSize}%`;
        document.body.classList.remove('font-large', 'font-xlarge');
        if (currentFontSize >= 125) document.body.classList.add('font-xlarge');
        else if (currentFontSize >= 110) document.body.classList.add('font-large');
    }

    // =========================================================================
    // HIGH CONTRAST
    // =========================================================================

    function toggleHighContrast() {
        isHighContrast = !isHighContrast;
        applyHighContrast();
        savePreferences();
        announceToScreenReader(`High contrast mode ${isHighContrast ? 'enabled' : 'disabled'}`);
    }

    function applyHighContrast() {
        document.body.classList.toggle('high-contrast', isHighContrast);
    }

    // =========================================================================
    // KEYBOARD NAVIGATION
    // =========================================================================

    function enhanceKeyboardNavigation() {
        // Show focus indicators for keyboard users only
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') document.body.classList.add('keyboard-nav');
        });
        document.addEventListener('mousedown', () => {
            document.body.classList.remove('keyboard-nav');
        });

        // Focus trapping in modals
        document.querySelectorAll('[role="dialog"]').forEach(modal => {
            modal.addEventListener('keydown', trapFocusInModal);
        });
    }

    function trapFocusInModal(e) {
        if (e.key !== 'Tab') return;

        const focusable = e.currentTarget.querySelectorAll(
            'a[href], button:not([disabled]), textarea, input:not([disabled]), select, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
            last.focus();
            e.preventDefault();
        } else if (!e.shiftKey && document.activeElement === last) {
            first.focus();
            e.preventDefault();
        }
    }

    // =========================================================================
    // SKIP LINKS
    // =========================================================================

    function setupSkipLinks() {
        document.querySelectorAll('.skip-link').forEach(link => {
            link.addEventListener('click', (e) => {
                const targetId = link.getAttribute('href').substring(1);
                const target = document.getElementById(targetId);
                if (target) {
                    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
                    target.focus();
                }
            });
        });
    }

    // =========================================================================
    // PREFERENCES
    // =========================================================================

    function savePreferences() {
        try {
            localStorage.setItem('accessibilityPreferences', JSON.stringify({
                fontSize: currentFontSize,
                highContrast: isHighContrast
            }));
        } catch (e) {
            console.warn('Could not save accessibility preferences:', e);
        }
    }

    function loadSavedPreferences() {
        try {
            const saved = localStorage.getItem('accessibilityPreferences');
            if (!saved) return;
            const prefs = JSON.parse(saved);
            if (prefs.fontSize) { currentFontSize = prefs.fontSize; applyFontSize(); }
            if (prefs.highContrast) { isHighContrast = prefs.highContrast; applyHighContrast(); }
        } catch (e) {
            console.warn('Could not load accessibility preferences:', e);
        }
    }

    // =========================================================================
    // SCREEN READER
    // =========================================================================

    function announceToScreenReader(message) {
        const el = document.createElement('div');
        el.setAttribute('role', 'status');
        el.setAttribute('aria-live', 'polite');
        el.className = 'sr-only';
        el.textContent = message;
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 1000);
    }

    // =========================================================================
    // EXPORTS & START
    // =========================================================================

    window.accessibility = { announceToScreenReader, increaseFontSize, decreaseFontSize, toggleHighContrast };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();