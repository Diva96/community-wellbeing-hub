/**
 * Community Wellbeing Hub - Events Calendar JavaScript
 * 
 * Handles events calendar functionality:
 * - Calendar rendering (month view)
 * - View switching (month/week/list)
 * - Event filtering by category
 * - Event detail modal
 * - Month navigation
 * - Add to calendar (.ics download)
 * 
 * @author Community Wellbeing Hub
 * @version 1.0.0
 */

(function() {
    'use strict';

    // =========================================================================
    // STATE
    // =========================================================================

    let currentDate = new Date();
    let currentView = 'month';
    let selectedCategory = 'all';
    let events = [];

    // =========================================================================
    // DOM ELEMENTS
    // =========================================================================

    const els = {
        calendarBody: document.getElementById('calendar-body'),
        currentMonth: document.getElementById('current-month'),
        viewButtons: document.querySelectorAll('.view-btn'),
        prevButton: document.querySelector('.month-navigation .nav-arrow:first-of-type'),
        nextButton: document.querySelector('.month-navigation .nav-arrow:last-of-type'),
        todayButton: document.querySelector('.today-btn'),
        categorySelect: document.getElementById('event-category'),
        calendarView: document.getElementById('calendar-view'),
        listView: document.getElementById('list-view'),
        eventModal: document.getElementById('event-modal'),
        modalClose: document.querySelector('.modal-close'),
        modalOverlay: document.querySelector('.modal-overlay')
    };

    // =========================================================================
    // SAMPLE EVENTS DATA
    // =========================================================================

    function initializeEvents() {
        const now = new Date();
        const m = now.getMonth();
        const y = now.getFullYear();

        events = [
            { id: 'e1', title: 'Free Health Screening', category: 'health', date: new Date(y,m,1), time: '10:00', duration: 120, location: 'Wellness Centre, Room 2B', description: 'Blood pressure, cholesterol screening, and health advice.', spaces: 20, booked: 15 },
            { id: 'e2', title: 'Coffee Morning', category: 'social', date: new Date(y,m,2), time: '14:00', duration: 90, location: 'Community Lounge', description: 'Friendly coffee morning. Meet new people and enjoy refreshments.', spaces: 30, booked: 22 },
            { id: 'e3', title: 'Yoga Class', category: 'fitness', date: new Date(y,m,3), time: '09:00', duration: 60, location: 'Community Hall', description: 'Gentle yoga suitable for all levels.', spaces: 15, booked: 12 },
            { id: 'e4', title: 'Digital Skills Workshop', category: 'educational', date: new Date(y,m,3), time: '18:00', duration: 90, location: 'Computer Lab', description: 'Basic computer skills, internet, and email.', spaces: 12, booked: 8 },
            { id: 'e5', title: 'Toddler Music Group', category: 'family', date: new Date(y,m,now.getDate()), time: '10:30', duration: 60, location: 'Family Centre', description: 'Music and movement for toddlers aged 1-3.', spaces: 20, booked: 18 },
            { id: 'e6', title: 'Painting Workshop', category: 'arts', date: new Date(y,m,6), time: '14:00', duration: 120, location: 'Arts Studio', description: 'Explore watercolor painting techniques.', spaces: 10, booked: 7 },
            { id: 'e7', title: 'Blood Pressure Check', category: 'health', date: new Date(y,m,8), time: '10:00', duration: 180, location: 'Health Centre', description: 'Free blood pressure monitoring. Drop-in.', spaces: 50, booked: 35 },
            { id: 'e8', title: 'Tai Chi', category: 'fitness', date: new Date(y,m,10), time: '18:00', duration: 60, location: 'Community Hall', description: 'Tai chi for balance and relaxation.', spaces: 20, booked: 16 },
            { id: 'e9', title: 'Family Fun Day', category: 'family', date: new Date(y,m,12), time: '10:00', duration: 240, location: 'Community Garden', description: 'Games, activities, and fun for the whole family.', spaces: 100, booked: 45 },
            { id: 'e10', title: 'Pottery Class', category: 'arts', date: new Date(y,m,13), time: '13:00', duration: 150, location: 'Arts Studio', description: 'Introduction to pottery and ceramics.', spaces: 8, booked: 6 },
            { id: 'e11', title: 'Book Club', category: 'social', date: new Date(y,m,15), time: '14:00', duration: 90, location: 'Community Lounge', description: 'Monthly book club discussion.', spaces: 15, booked: 12 },
            { id: 'e12', title: 'Nutrition Workshop', category: 'educational', date: new Date(y,m,17), time: '18:30', duration: 90, location: 'Meeting Room', description: 'Healthy eating, meal planning, and nutrition basics.', spaces: 25, booked: 19 },
            { id: 'e13', title: 'Mental Health Support', category: 'health', date: new Date(y,m,20), time: '11:00', duration: 90, location: 'Counseling Suite', description: 'Confidential peer support group.', spaces: 12, booked: 9 },
            { id: 'e14', title: 'Walking Group', category: 'fitness', date: new Date(y,m,24), time: '09:00', duration: 120, location: 'Hub entrance', description: '5km gentle walk around local parks.', spaces: 30, booked: 22 },
            { id: 'e15', title: 'Photography Workshop', category: 'arts', date: new Date(y,m,27), time: '14:00', duration: 120, location: 'Arts Studio', description: 'Basic photography skills.', spaces: 12, booked: 10 }
        ];
    }

    // =========================================================================
    // INITIALIZATION
    // =========================================================================

    function init() {
        if (!els.calendarBody) return;
        initializeEvents();
        setupEventListeners();
        renderCalendar();
        updateMonthDisplay();
        console.log('✅ Events calendar initialized');
    }

    function setupEventListeners() {
        // View switching
        els.viewButtons.forEach(btn => {
            btn.addEventListener('click', () => switchView(btn.dataset.view));
        });

        // Month navigation
        if (els.prevButton) els.prevButton.addEventListener('click', () => navigateMonth(-1));
        if (els.nextButton) els.nextButton.addEventListener('click', () => navigateMonth(1));
        if (els.todayButton) els.todayButton.addEventListener('click', goToToday);

        // Category filter
        if (els.categorySelect) {
            els.categorySelect.addEventListener('change', (e) => {
                selectedCategory = e.target.value;
                currentView === 'list' ? renderListView() : renderCalendar();
            });
        }

        // Modal
        if (els.modalOverlay) els.modalOverlay.addEventListener('click', closeModal);
        if (els.modalClose) els.modalClose.addEventListener('click', closeModal);
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && els.eventModal && !els.eventModal.hasAttribute('hidden')) closeModal();
        });
    }

    // =========================================================================
    // VIEW SWITCHING
    // =========================================================================

    function switchView(view) {
        currentView = view;
        els.viewButtons.forEach(btn => {
            const isActive = btn.dataset.view === view;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-pressed', isActive);
        });

        if (view === 'list') {
            if (els.calendarView) els.calendarView.setAttribute('hidden', '');
            if (els.listView) { els.listView.removeAttribute('hidden'); renderListView(); }
        } else {
            if (els.listView) els.listView.setAttribute('hidden', '');
            if (els.calendarView) { els.calendarView.removeAttribute('hidden'); renderCalendar(); }
        }
    }

    // =========================================================================
    // CALENDAR RENDERING
    // =========================================================================

    function renderCalendar() {
        if (!els.calendarBody) return;

        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const lastDay = new Date(year, month + 1, 0).getDate();
        const prevMonthLastDay = new Date(year, month, 0).getDate();
        const totalCells = Math.ceil((firstDay + lastDay) / 7) * 7;

        let html = '';
        let dayCounter = 1;
        let nextMonthCounter = 1;

        for (let i = 0; i < totalCells; i++) {
            let dayClass = 'calendar-day';
            let dayNumber = '';
            let cellDate = null;

            if (i < firstDay) {
                dayClass += ' other-month';
                dayNumber = prevMonthLastDay - firstDay + i + 1;
            } else if (dayCounter <= lastDay) {
                dayNumber = dayCounter;
                cellDate = new Date(year, month, dayCounter);
                if (cellDate.toDateString() === new Date().toDateString()) dayClass += ' today';
                dayCounter++;
            } else {
                dayClass += ' other-month';
                dayNumber = nextMonthCounter++;
            }

            html += `<div class="${dayClass}"><span class="day-number">${dayNumber}</span>`;
            if (dayClass.includes('today')) html += '<span class="today-badge">Today</span>';

            if (cellDate) {
                const dayEvents = getEventsForDate(cellDate);
                if (dayEvents.length > 0) {
                    html += '<div class="day-events">';
                    dayEvents.forEach(evt => {
                        html += `<button class="event-pill ${evt.category}" data-event-id="${evt.id}" onclick="window.eventsModule.showEventDetails('${evt.id}')">
                            <span class="event-time">${formatTime(evt.time)}</span>
                            <span class="event-title">${evt.title}</span>
                        </button>`;
                    });
                    html += '</div>';
                }
            }
            html += '</div>';
        }

        els.calendarBody.innerHTML = html;
    }

    // =========================================================================
    // LIST VIEW
    // =========================================================================

    function renderListView() {
        const container = els.listView ? (els.listView.querySelector('.events-list') || els.listView) : null;
        if (!container) return;

        let filtered = selectedCategory === 'all' ? events : events.filter(e => e.category === selectedCategory);
        filtered.sort((a, b) => a.date - b.date);

        if (filtered.length === 0) {
            container.innerHTML = '<p style="text-align:center;padding:2rem;">No events found.</p>';
            return;
        }

        let html = '';
        filtered.forEach(event => {
            const d = event.date;
            const spacesLeft = event.spaces - event.booked;
            html += `
                <article class="event-list-item" data-category="${event.category}">
                    <div class="event-date">
                        <span class="date-day">${d.getDate()}</span>
                        <span class="date-month">${d.toLocaleDateString('en-GB',{month:'short'}).toUpperCase()}</span>
                    </div>
                    <div class="event-info">
                        <span class="event-category-badge ${event.category}">${getCategoryName(event.category)}</span>
                        <h3>${event.title}</h3>
                        <p class="event-meta">🕐 ${formatTime(event.time)} | 📍 ${event.location}</p>
                        <p>${event.description}</p>
                        <p><strong>${spacesLeft > 0 ? spacesLeft + ' spaces remaining' : 'Fully booked'}</strong></p>
                        <div class="event-actions">
                            <a href="booking.html?event=${event.id}" class="btn btn-primary btn-small">Book Now</a>
                            <button class="btn btn-secondary btn-small" onclick="window.eventsModule.addToCalendar('${event.id}')">Add to Calendar</button>
                        </div>
                    </div>
                </article>`;
        });

        container.innerHTML = html;
    }

    // =========================================================================
    // NAVIGATION
    // =========================================================================

    function navigateMonth(direction) {
        currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + direction, 1);
        renderCalendar();
        updateMonthDisplay();
    }

    function goToToday() {
        currentDate = new Date();
        renderCalendar();
        updateMonthDisplay();
    }

    function updateMonthDisplay() {
        if (els.currentMonth) {
            els.currentMonth.textContent = currentDate.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
        }
    }

    // =========================================================================
    // EVENT MODAL
    // =========================================================================

    function showEventDetails(eventId) {
        const event = events.find(e => e.id === eventId);
        if (!event || !els.eventModal) return;

        const modalBody = els.eventModal.querySelector('.modal-body');
        const modalTitle = els.eventModal.querySelector('#modal-title');
        if (modalTitle) modalTitle.textContent = event.title;

        const dateStr = event.date.toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        const spacesLeft = event.spaces - event.booked;

        if (modalBody) {
            modalBody.innerHTML = `
                <span class="event-category-badge ${event.category}">${getCategoryName(event.category)}</span>
                <h3>Date & Time</h3><p><strong>${dateStr}</strong><br>${formatTime(event.time)}</p>
                <h3>Location</h3><p>${event.location}</p>
                <h3>Description</h3><p>${event.description}</p>
                <h3>Availability</h3><p>${event.booked}/${event.spaces} booked — <strong>${spacesLeft} spaces remaining</strong></p>
                <div style="margin-top:1.5rem;display:flex;gap:1rem;flex-wrap:wrap;">
                    <a href="booking.html?event=${event.id}" class="btn btn-primary">Book This Event</a>
                    <button class="btn btn-secondary" onclick="window.eventsModule.addToCalendar('${event.id}')">Add to Calendar</button>
                </div>`;
        }

        els.eventModal.removeAttribute('hidden');
        if (els.modalClose) els.modalClose.focus();
    }

    function closeModal() {
        if (els.eventModal) els.eventModal.setAttribute('hidden', '');
    }

    // =========================================================================
    // ADD TO CALENDAR
    // =========================================================================

    function addToCalendar(eventId) {
        const event = events.find(e => e.id === eventId);
        if (!event) return;

        const startDate = new Date(event.date);
        const [h, m] = event.time.split(':');
        startDate.setHours(parseInt(h), parseInt(m));

        const endDate = new Date(startDate);
        endDate.setMinutes(endDate.getMinutes() + event.duration);

        const fmt = d => d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

        const ics = `BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nUID:${event.id}@wellbeinghub.org\nDTSTAMP:${fmt(new Date())}\nDTSTART:${fmt(startDate)}\nDTEND:${fmt(endDate)}\nSUMMARY:${event.title}\nDESCRIPTION:${event.description}\nLOCATION:${event.location}\nEND:VEVENT\nEND:VCALENDAR`;

        const blob = new Blob([ics], { type: 'text/calendar' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${event.title.replace(/\s+/g, '-')}.ics`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    // =========================================================================
    // UTILITIES
    // =========================================================================

    function getEventsForDate(date) {
        let dayEvents = events.filter(e => e.date.toDateString() === date.toDateString());
        if (selectedCategory !== 'all') dayEvents = dayEvents.filter(e => e.category === selectedCategory);
        return dayEvents;
    }

    function formatTime(time) {
        const [hours, minutes] = time.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
        return `${displayHour}:${minutes} ${ampm}`;
    }

    function getCategoryName(category) {
        const names = { health: 'Health & Wellness', social: 'Social Events', family: 'Family Activities', educational: 'Educational', fitness: 'Fitness & Exercise', arts: 'Arts & Crafts' };
        return names[category] || category;
    }

    // =========================================================================
    // GLOBAL EXPORTS & START
    // =========================================================================

    window.eventsModule = { showEventDetails, addToCalendar };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();