# Liquid-glass website components

Open [the component gallery](../assets/web-ui/index.html) for runnable examples. Copy glass-ui.css and, when needed, glass-ui.js into the target project. The gallery-specific files are optional. To add the prismatic bevel, also load prism.js, mark exposed controls with data-lg-prism, then call mountPrism() after the markup is present. On teardown, call destroy() on the returned instance. Put the classes inside a scope with class lg-ui, load both files, and call mountGlassUI() once after the markup is present. The function also accepts a container element and returns toast(message) and destroy(). Use unique IDs for tab panels and dialogs.

| Component | Copy from the gallery |
| --- | --- |
| Buttons and icon actions | Actions |
| Navigation bar, dropdown and tabs | Site header and Navigation |
| Text input, select, range, switch and checkbox | Forms |
| Accordions, modal and toast | Disclosures & feedback |
| Tooltip | The question-mark action |
| Surface, card and toolbar | Page header and component groups |

Use native controls and keep visible labels, focus indicators, and keyboard operability. The dropdown is a disclosure of ordinary links and buttons. A product that requires ARIA menu or menubar semantics needs the corresponding arrow-key interaction pattern. The tabs use automatic activation and arrow-key navigation. The dialog uses the native modal focus cycle and Escape behavior. Keep the toast status region in the DOM before sending messages.

Override the scoped --lg-* tokens for color, center transmission, edge highlight, focus, radius, and diffusion. The prism renderer generates a rounded displacement map from measured control dimensions. Its center stays nearly neutral while the rim bends the nearby backdrop. Three bounded channel displacements introduce subtle separation at the bevel. The light-facing glints are CSS highlights. Check the effect over distinct shapes or linework and leave text and icons in the foreground.

Chromium is the verified rendering target for the SVG backdrop effect. Browsers without SVG backdrop rendering retain the clear CSS surface, and browsers without backdrop filtering get the solid fallback. Reduced transparency disables the optical backdrop. Use a single prism layer for grouped controls where appropriate, since nested backdrop roots can constrain what a child refracts. Keep many simultaneous or animated lenses off dense interfaces until measured. Apply the filter to regular rounded controls with consistent corner radii. Use the separate Canvas material starter for arbitrary artwork geometry.

Check normal, hover, pressed, disabled and focus states at desktop and mobile widths. Open overlays with keyboard only, invoke every action, and confirm closing restores useful focus. Check reduced motion and forced colors. Preserve meaningful labels for icon buttons.
