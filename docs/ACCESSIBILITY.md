# Accessibility target: WCAG 2.2 AA
Use native semantic HTML, landmarks, meaningful titles, document language, logical headings, labels and accessible names. Buttons act; links navigate. Provide skip navigation when useful.
All tasks must work by keyboard with logical focus order, visible focus, no traps and focus not obscured. Dialogs manage focus and restore it; Escape closes dismissible dialogs. Avoid custom widgets unless necessary; follow ARIA APG patterns.
Text contrast >=4.5:1 (large text >=3:1); relevant UI boundaries and graphics >=3:1. Never rely solely on color. Provide meaningful alt text and hide decorative imagery from assistive technology. Announce important status changes without excessive live regions.
Forms: persistent labels, instructions, field-linked errors, accessible validation and appropriate autocomplete. Avoid unnecessary repeated entry. Support password managers and paste if authentication exists.
Support 200% text zoom and reflow at 320 CSS px except legitimate two-dimensional content. WCAG AA target size is generally 24x24 CSS px or qualifying spacing/exceptions; prefer 44x44 for touch. Respect reduced motion; avoid flashing and provide controls for moving content.
Run axe where available; manually test keyboard, zoom, focus, contrast and core screen-reader flow. Record failures. Automated checks do not certify WCAG or RGAA compliance.
References: https://www.w3.org/TR/WCAG22/ ; https://www.w3.org/WAI/ARIA/apg/ ; https://accessibilite.numerique.gouv.fr/
