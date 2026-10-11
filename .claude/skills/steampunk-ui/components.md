# Component Library

## 1. Buttons (Brass Plate with Rivets)
**Logic:** A metallic brass look with small circles at the corners to simulate rivets.
```html
<button class="sp-button">
  <span class="rivet tl"></span>
  <span class="rivet tr"></span>
  <span class="rivet bl"></span>
  <span class="rivet br"></span>
  Submit Choice
</button>
```
```css
.sp-button {
  position: relative;
  background: linear-gradient(145deg, var(--color-brass), var(--color-copper));
  color: var(--color-dark-iron);
  border: 2px solid var(--color-dark-iron);
  font-family: var(--font-heading);
  font-weight: bold;
  padding: 10px 20px;
  cursor: pointer;
  box-shadow: var(--shadow-drop);
  text-transform: uppercase;
}
.rivet {
  position: absolute;
  width: 6px;
  height: 6px;
  background: var(--color-dark-iron);
  border-radius: var(--radius-rivet);
  box-shadow: inset 1px 1px 1px rgba(255,255,255,0.3);
}
.tl { top: 3px; left: 3px; }
.tr { top: 3px; right: 3px; }
.bl { bottom: 3px; left: 3px; }
.br { bottom: 3px; right: 3px; }
```

## 2. Cards (Leather Panel with Stitched Border)
**Logic:** Dark brown background with a dashed border simulating stitching.
```html
<div class="sp-card">
  <h3>Battle Stats</h3>
  <p>Content goes here...</p>
</div>
```
```css
.sp-card {
  background-color: var(--color-leather-brown);
  border: var(--border-stitch);
  padding: var(--spacing-lg);
  box-shadow: var(--shadow-inset);
  border-radius: var(--radius-panel);
  color: var(--color-parchment);
}
```

## 3. Navbar (Riveted Iron Bar)
**Logic:** A heavy dark bar with a metallic sheen.
```html
<nav class="sp-navbar">
  <div class="logo">MUSIMON</div>
  <div class="links">...</div>
</nav>
```
```css
.sp-navbar {
  background: linear-gradient(to bottom, #3a3a3a, #1a1a1a);
  border-bottom: 4px solid var(--color-copper);
  padding: var(--spacing-md);
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 4px 10px rgba(0,0,0,0.5);
}
```

## 4. Inputs
**Logic:** Parchment-style backgrounds with copper borders.
```css
.sp-input {
  background-color: var(--color-parchment);
  border: 2px solid var(--color-copper);
  color: var(--color-dark-iron);
  font-family: var(--font-body);
  padding: 8px;
  border-radius: 4px;
}
```

## 5. Motifs & Animations
- **Gears:** Use as background decorative elements.
  - CSS: `animation: rotate 20s linear infinite;`
- **Steam:** Subtle opacity fades of grey-white clouds.
- **Reduced Motion:** 
```css
@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}
```
