---
name: steampunk-ui
description: 'Design and implement Musimon React pages and components with a full-page steampunk look, responsive layouts, everyday wording, navigation, and accessible interactions.'
---

# Steampunk UI Skill

## When to Use
Use this skill whenever creating or editing a Musimon page, component, layout, navigation element, or other frontend UI.

## Visual Identity
- Keep the adventurous, hand-built steampunk feel with iron, copper, brass, warm leather, and parchment.
- Use the existing theme variables and serif typography; use rivets, record grooves, metal edging, and restrained gear details as accents.
- Prefer rich full-width backgrounds and layered page sections over a small centered card surrounded by empty space.

## Style Guidelines
1. **Full-page composition:** Give the page content room to fill the viewport. Use broad hero areas, split layouts, section bands, or full-width panels; do not make every page a gray backdrop with one small box in the middle.
2. **Navigation:** Put a persistent, responsive top navigation bar on the app shell. Include clear links for Home, Submit a song, Battles, and Stats, plus the relevant Log in, Sign up, or Log out action.
3. **Everyday wording:** Use familiar labels such as “Sign up,” “Log in,” “Log out,” “Username,” “Email,” “Password,” “Submit a song,” and “Song link.” Keep steampunk in the visuals rather than making interface copy hard to understand.
4. **Theme:** Import `theme.css` and use its CSS variables for colors, typography, and spacing. Do not introduce gray starter-template styling, pure white surfaces, neon colors, or unrelated fonts.
5. **Components:** Style buttons as clear brass controls, navigation as a riveted iron or leather bar, and form areas as integrated page sections rather than default tiny cards.
6. **Responsive behavior:** Keep navigation, forms, and split-page layouts usable on narrow screens; stack columns when space is limited.
7. **Accessibility:** Use semantic landmarks, labels associated with inputs, visible keyboard focus, descriptive link text, and `aria-hidden="true"` for decorative details. Target at least 4.5:1 text contrast.
8. **Motion:** Keep animation subtle and disable nonessential motion when `prefers-reduced-motion` is enabled.

## Implementation Checklist
- [ ] Does the content use the available viewport instead of a small centered card?
- [ ] Is there a consistent, responsive top navigation with working route links and auth actions?
- [ ] Are all labels and messages in plain, familiar language?
- [ ] Does the page import and use the shared theme variables?
- [ ] Do form labels, keyboard focus, and status/error messages remain accessible?
- [ ] Do decorative details avoid interfering with content and respect reduced-motion preferences?
