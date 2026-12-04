---
name: liquid-glass-motion
description: Build or refine clear refractive glass sculptures and oil-like motion for web artwork, posters, and animated loops. Also build reusable liquid-glass website controls such as buttons, menus, tabs, dialogs, and forms. Use when the brief calls for optical glass artwork or a glass UI material.
---

# Liquid Glass Motion

For website controls, start with the [component kit](references/web-ui.md). Preserve accessible DOM interactions and adapt the glass tokens to the host project. Use the prism renderer for a clear center and geometry-dependent bevel displacement when the brief calls for clear reflective controls. Use the artwork workflow below when the brief calls for spatial refraction or a moving glass sculpture.

Separate the scene and typography to refract from the foreground controls, branding, and information. Follow the user's references for shape, material, and movement independently. An opaque reference can guide the silhouette of a transparent object. Preserve an existing composition, stack, and motion path when the request only changes one of them.

1. Establish the undistorted composition and a glass-off view. Place the glass so particular letter strokes remain visible before, through, and after the crossing.
2. Build the silhouette before polishing lighting. Tune rounded volume, asymmetry, taper, apertures, and folds on white and over a structured background. Use original geometry and assets cleared for the project.
3. Refract the scene within the shape using thickness and surface normals. Keep the primary transmitted image sharp. Use Fresnel reflections and restrained dispersion to describe the volume.
4. Compose each requested aspect ratio independently. For loops, give each piece its own periodic path through typography and negative space. Adjust pace before inventing extra movement.
5. Inspect white, background-only, and full-art proofs. Compare glass on and off at native and small display sizes, then scrub the loop for readable crossings and a seamless wrap.

For material choices, rendering methods, failure modes, and geometry recipes, see [Optics and art direction](references/optics.md). For animation timing, the starter contract, and export, see [Motion and delivery](references/motion.md).

Open [the starter](assets/starter/index.html) for a dependency-free browser example. Copy its files to the target project only when a starter is useful. Adapt its reference geometry and viewport controls to the brief. If an effect needs live perspective, accurate multi-surface transmission, or large high-frame-rate scenes, evaluate a GPU renderer using the host project's stack.
