# Community Wellbeing Hub: Website

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Accessibility](https://img.shields.io/badge/accessibility-WCAG--minded-1E5AA8)
![License](https://img.shields.io/badge/license-MIT-green)

**Live site → https://diva96.github.io/community-wellbeing-hub/**

A responsive, accessible six-page website for a local community wellbeing centre, with an interactive events calendar, a multi-step booking form and working e-mail notifications. Built with plain HTML, CSS and JavaScript (no frameworks).

![Screenshot of the home page](docs/screenshot.png)

## Pages

| Page | Highlights |
|---|---|
| **Home** | Hero, featured events, newsletter sign-up |
| **Services** | Directory of health, family and community services |
| **Events** | Interactive calendar and list views, category filters, event details modal, *add to calendar* |
| **Booking** | Multi-step registration form with real-time validation, saved drafts and e-mail confirmation |
| **News** | Stories and community updates |
| **Contact** | Validated contact form that sends an e-mail to staff and a copy to the visitor |

## Accessibility

- **Accessibility toolbar**: adjustable text size and a high-contrast mode, remembered between visits
- Skip links, visible focus styles, focus trapping in menus and modals, and keyboard shortcuts
- Semantic HTML with ARIA labels and roles throughout
- Respects `prefers-reduced-motion`, and includes a print stylesheet

## Technical details

- **Responsive, mobile-first CSS**: breakpoints at 576, 768, 1024 and 1280 px, plus an accessible mobile navigation menu
- **Vanilla JavaScript** modules per page (`main`, `events`, `booking`, `contact`, `accessibility`), about 2,900 lines in total
- **EmailJS** sends real e-mails from the booking and contact forms without a back-end server
- Hosted on **GitHub Pages**

## Run locally

Clone the repo and open `index.html` in a browser, or serve the folder:

```bash
git clone https://github.com/Diva96/community-wellbeing-hub.git
cd community-wellbeing-hub
python -m http.server 8000   # then open http://localhost:8000
```

## Author

**Divagar Yogananth**, Computing Science student at Coventry University London
[GitHub](https://github.com/Diva96) · [LinkedIn](https://www.linkedin.com/in/divagar-yogananth)
