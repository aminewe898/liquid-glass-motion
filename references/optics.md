# Optics and art direction

## Layering

Render the background and live, editable type to a clean backing image. Read it before drawing glass, highlights, or overlays. At each frame, reconstruct the glass over that same clean backing. Use the resulting displacement only where the material exists. A true aperture shows the clean backing, while nearby inner walls bend it. Place any foreground marks and controls after the optics.

For type, use one bilinear transmitted sample per channel. Bounded displacement and restrained dispersion preserve readability and avoid ghosts. Sample tinted environmental reflections from scenery without text, or from a region known to contain only scenery. DOM or Canvas type can serve as the source if the rendering path preserves font metrics and the user can edit the underlying content. Refraction and transparency make different contributions to the visual result.

## Practical geometry

- **Swept ribbon.** Sweep thick elliptical sections along a smoothly joined spline, rotate the local frame, vary width and thickness, and cap the ends. Use a frame that avoids flips. A wide, thin sweep through a tight U-turn easily reads as film or a tentacle.
- **Organic solids.** Start with distinct radial profiles around each local center. Combine a few low-frequency lobes with asymmetric phase offsets and shift the thickness peak off center. Tune each profile individually. Excessive third-order symmetry produces flower or propeller shapes.
- **Apertures and folds.** Carve an offset, angled opening through both faces. In a projected height field, intersect the outer interior field with the positive exterior of the hole. Smooth the intersection, then differentiate the resulting field for inner-wall normals. A hole painted into the surface loses the interaction with the scene.
- **Depth.** The starter evaluates round front and rear surfaces per pixel. It keeps only the frontmost volume where separate bodies overlap. A screen-space approximation works for art-directed compositions with occasional overlap. True nested glass, rotating cameras, or complex multi-bounce lighting calls for scene geometry and a renderer with suitable transmission support.

## Practical material

For air to clear glass, 1.50–1.51 is a useful starting index. At normal incidence the ideal reflected fraction is roughly 4% at 1.505 using ((1.505 - 1) / (1.505 + 1))². Use Snell refraction to estimate the lateral shift through the volume and Fresnel to strengthen grazing reflections. The starter uses a bounded depth lookup at the back surface with Schlick Fresnel, restrained RGB offsets, a rear-interface highlight, a soft shadow, and an offset transmitted highlight. Its internal reflection and caustics are visual approximations.

White on white needs a reflected light structure. Try long softbox bands, a moderately darker reflected cabinet plane or studio flag, and one narrow edge highlight. Tune these over pure white first. Amber reads as reflected light when it follows surface orientation and falls off across the volume. Render colorless transmission through the body. A dark constant contour reads as ink or chrome. Broad frosted gradients, constant dark strokes, and high-contrast color fringing undermine clarity.

## Iteration checks

| Symptom | Adjustment |
| --- | --- |
| Transparent sticker or plastic sheet | Increase real thickness, round the section, add a distinct far interface, and widen a nearby highlight. |
| Tentacle silhouette | Break the long sweep into distinct bodies if the brief allows. Vary their size, hollow versus solid profile, and path. |
| Uniform balloons | Use different radial profiles, off-center mass, offset openings, and unequal curvature. |
| Text appears printed on glass | Use actual displacement restricted to material and inspect a single stroke at the entry and exit. |
| Letters split or disappear | Reduce bounded displacement or overlap, remove duplicated transmission, and move paths away from dense glyph clusters. |
| White proof nearly disappears | Strengthen one midtone environmental reflection and a narrow light separation before increasing opacity. |

For the underlying dielectric model, see [Physically Based Rendering, 4th ed., Specular Reflection and Transmission](https://pbr-book.org/4ed/Reflection_Models/Specular_Reflection_and_Transmission).
