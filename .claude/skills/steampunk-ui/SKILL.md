# Steampunk UI Skill

## When to Use
Use this skill whenever creating or editing a page, component, layout, or any visual element in the Musimon project. Every frontend change must align with these aesthetic and technical guidelines.

## Visual Identity
Steampunk fuses Victorian aesthetics with industrial-age machinery and sci-fi fantasy. 
- **Mood:** Adventurous, vintage-futuristic, imaginative.
- **Core Elements:** Copper tones, cogwheels, leather, serif type, steam and smoke motifs.

## Style Guidelines
1. **Theme:** Always import `theme.css`. Never hardcode colors or fonts.
2. **Aesthetics:** Avoid flat modern styles, pure white backgrounds, sans-serif defaults, and neon colors.
3. **Components:** 
    - Buttons: Brass plates with rivets.
    - Cards: Leather panels with stitched borders.
    - Navbar: Riveted iron bars.
4. **Motifs:** Use gear rotations, steam/smoke, and rivets strategically. Animations must be subtle.
5. **Accessibility:** Maintain 4.5:1 contrast and use `aria-hidden` for decorative elements.

## Implementation Checklist
- [ ] Imports `theme.css`?
- [ ] Uses CSS variables for all colors/fonts?
- [ ] No flat white backgrounds or sans-serif defaults?
- [ ] Buttons have brass/rivet styling?
- [ ] Cards have leather/stitch styling?
- [ ] Contrast ratio $\ge$ 4.5:1?
- [ ] Decorative gears/smoke marked `aria-hidden="true"`?
- [ ] Subtle animations respect `prefers-reduced-motion`?
