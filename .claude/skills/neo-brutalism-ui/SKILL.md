---
name: neo-brutalism-ui
description: "Triggers whenever building, editing, or reviewing frontend pages, components, or styles. Read and follow this skill before any UI work."
---

# Neo-Brutalism UI

Use this skill whenever building, editing, or reviewing frontend pages, components, or styles. Read it before starting UI work. This is a cleaner, more structured evolution of classic Brutalism: raw and honest, bold, confident, functional, and built with good UI practice.

## Design tokens

Define the visual system once in the shared theme stylesheet or Tailwind config. Pages and components must consume these tokens instead of introducing hardcoded colors, fonts, borders, shadows, radii, or spacing.

- Colors: off-white background `#FFFDF5`; black `#000` for text and borders; saturated yellow `#FFD600`, pink `#FF5C8A`, and blue `#3A6BFF` as the accent palette. Use the accents with black text or black borders for contrast. Do not add colors or pastels.
- Borders: `3px solid black` for cards, buttons, and inputs. Use thick black divider lines between sections.
- Shadows: hard offset shadows only, such as `6px 6px 0 #000`. Never blur shadows.
- Radius: square corners by default; at most `4px`, used consistently.
- Typography: one bold display face for headings (`Space Grotesk` or `Archivo Black`) and one mono or sans-serif body face. Use very large, `clamp()`-based display headings with heavy weights.
- Spacing: use an 8px-based scale, represented by shared spacing tokens.
- Define shared tokens for typography sizes, line heights, focus outlines, interaction offsets, and breakpoints where practical.

## Layout rules

- Build a stark, visible grid with purposeful asymmetry: offset blocks, uneven columns, and one dominant element per section.
- Preserve clear reading order, alignment, and legibility. Asymmetry must never make content harder to scan.
- Use strong section boundaries and thick divider lines instead of ornamental decoration.
- Keep layouts full-page and content-led. Adapt the grid cleanly down to narrow mobile widths.

## Component specifications

Apply the shared tokens consistently to every state.

- **Buttons:** 3px black border, square or consistently 4px corners, bold text, minimum 44px target, and a hard offset shadow. Default uses an accent fill and black text. Hover/active shifts the element toward the shadow and reduces the shadow by the same amount to simulate a press. Focus uses a clearly visible outline. Disabled controls remain legible, lose the press affordance, and use a not-allowed cursor.
- **Cards:** 3px black border and a hard offset shadow, with off-white or an approved accent fill. Hover only when interactive: shift toward the shadow and reduce the shadow. Focusable cards show the shared focus outline. Disabled cards remain visibly inactive without relying on color alone.
- **Inputs:** off-white fill, black text, 3px black border, square or consistent 4px corners, and at least 44px height. Hover must not hide the border. Focus uses the shared visible outline. Disabled inputs remain legible and non-interactive.
- **Navigation:** strong black divider/border, clear active link styling from the approved palette, and tap targets of at least 44px. Hover uses a clear underline or pressed treatment; focus and disabled states follow shared rules.
- **Modals:** black 3px frame, off-white or approved solid accent surfaces, hard offset shadow, clear heading/action order, and obvious focus indication. Do not use overlays that blur content.
- **Tags:** compact rectangular labels with black text and a 3px black outline or a solid approved accent background. Hover, focus, and disabled states are only needed when a tag is interactive and must follow the same shared interaction rules.

## Usability guardrails

- Maintain WCAG AA text and control contrast; verify accent combinations rather than assuming they pass.
- Provide visible keyboard focus states and semantic, labeled controls.
- All interactive targets must be at least 44px tall/wide.
- Support viewport widths down to 360px without horizontal page overflow.
- Respect reduced-motion preferences. Keep motion limited to functional feedback.
- Do not use decorative effects that do not serve a purpose.

## Do and don't

**Do**
- Use the shared design tokens for every page, component, and state.
- Use bold type, strong grid lines, solid palette blocks, and purposeful asymmetry.
- Make hover, focus, pressed, and disabled states clear and accessible.

**Don't**
- Use blur, gradients, glassmorphism, textures, or blurred shadows.
- Use pill shapes, ornamental decoration, or Victorian/serif styling.
- Add colors outside the specified palette.
- Add one-off hardcoded theme values in page or component styles.

## Pre-delivery checklist

- [ ] Shared tokens are the single source of truth; no one-off page colors, fonts, borders, shadows, radii, or spacing values were introduced.
- [ ] All surfaces use the off-white/black/accent palette; there are no gradients, textures, or blurred shadows.
- [ ] Cards, buttons, and inputs use 3px black borders and square/consistent corners.
- [ ] Every interactive component has default, hover/pressed, visible-focus, and disabled states where applicable.
- [ ] Headings use the bold display typeface and responsive `clamp()` sizes; body copy uses the chosen body face.
- [ ] Layout uses a readable visible grid and thick section dividers, with asymmetry that does not impair comprehension.
- [ ] Contrast, semantic labels, keyboard access, and 44px minimum targets are checked.
- [ ] The page remains usable at 360px and respects reduced-motion settings.
- [ ] No legacy theme styling, gradients, ornaments, serif theme fonts, or unused theme tokens remain.
