# Liquid-glass website components

Open [the component gallery](../assets/web-ui/index.html) for runnable examples. Copy glass-ui.css and, when needed, glass-ui.js into the target project. The gallery-specific files are optional. Put the classes inside a scope with class lg-ui, load both files, and call mountGlassUI() once after the markup is present. The function also accepts a container element and returns toast(message) and destroy(). Use unique IDs for tab panels and dialogs.

| Component | Copy from the gallery |
| --- | --- |
| Buttons and icon actions | Actions |
| Navigation bar, dropdown and tabs | Site header and Navigation |
| Text input, select, range, switch and checkbox | Forms |
| Accordions, modal and toast | Disclosures & feedback |
| Tooltip | The question-mark action |
| Surface, card and toolbar | Page header and component groups |

Use native controls and keep visible labels, focus indicators, and keyboard operability. The dropdown is a disclosure of ordinary links and buttons. A product that requires ARIA menu or menubar semantics needs the corresponding arrow-key interaction pattern. The tabs use automatic activation and arrow-key navigation. The dialog uses the native modal focus cycle and Escape behavior. Keep the toast status region in the DOM before sending messages.

Override the scoped --lg-* tokens for color, opacity, edge highlight, focus, radius, and blur. Keep highly saturated or high-detail backgrounds away from small labels, and test contrast in each relevant state over the actual page. Use glass on exposed surfaces. Nested backdrops and large constantly animated blurs may be costly. The CSS stack uses backdrop filtering, graded tint and inset edge highlights, with a solid fallback and reduced-transparency styling. For optical displacement that actually bends graphics or typography, use the separate Canvas material starter on artwork layers while keeping pointer- and keyboard-operated controls in the DOM.

Check normal, hover, pressed, disabled and focus states at desktop and mobile widths. Open overlays with keyboard only, invoke every action, and confirm closing restores useful focus. Check reduced motion and forced colors. Preserve meaningful labels for icon buttons.
