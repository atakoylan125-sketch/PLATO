# Hang Time · A lighting continuity test

[Watch the film](../Hang-Time.mp4) · [Compare the lighting passes](../Hang-Time-Light-Test.mp4) · [Open the reference](../reference.png) · [Camera data](camera.json) · [Editable project](project.json)

The play lasts five seconds. The film stretches it to twelve. At the catch, the camera circles the players, rises above the backboard, returns to the original angle and follows the dunk. The MP4 includes original sound effects. The interactive preview and browser exports are silent.

## Run the experiment

Start the [local preview server](../README.md#build-and-run), then open [Hang Time](http://127.0.0.1:8794/Plato.html?scene=hangtime). Alternatively, open the standalone HTML, click the set name and import [project.json](project.json) with **Open project (.json)**.

1. Play the film with Space. Watch the shadows as the camera crosses above the backboard.
2. Choose **Orbit start** and **Orbit return**. The film advances from 5.20 s to 9.20 s. Both views show the same instant on the court, 3.76 s.
3. Scrub to an overhead angle near 7.2 s. Toggle **Reference sun** and **Sun +90°**. Only the sun azimuth changes. The players, camera, lens and set clock stay in place. Select **Reference sun** to restore the original direction.
4. Open **Set → Compare** at the start of the film to inspect the wide reference against the virtual set. **Apply to all shots** links environment settings. Keep the lighting transition off for a static sun.

## What the reference controls

The existing wide camera approximates the perspective of the 2048 × 1152 court photo. We manually marked the backlight near pixel (408, 318) behind the near backboard. [The film preset](../hang-time.js) projects a ray through that point using the 31.166 mm virtual lens and the camera orientation. That gives an estimated azimuth of −44.11° and elevation of 12.35°. The light stays fixed relative to the court throughout the film.

The backboard hides the sun, so the mark is an artistic estimate. A different image imported in Scene design is a visual reference only. It does not recalibrate the light or reconstruct the set.

## Results

The master contains 360 frames at 30 fps and 1280 × 720. We measured the original RGB renders before H.264 compression. Frame numbers start at zero. Error is the mean absolute difference across pixels and color channels on a scale of 0 to 255.

| Comparison | Mean absolute error |
| --- | ---: |
| Reference light, orbit start vs. return (156 and 276) | 0.00 |
| Reference light, start vs. halfway around the orbit (156 and 216) | 61.02 |
| Reference light vs. rotated sun at the return (276) | 12.68 |
| Reference light vs. rotated sun across all 121 paired orbit frames | 15.66 |

The two return frames in each individual pass were byte-identical to their respective start frames. The paired renders show the effect of changing one lighting parameter. Shadow direction on the screen changes with viewpoint even when the light stays fixed in the world.

These results verify repeatability inside PLATO. They do not establish how closely a video generation model will follow the camera or preserve the light. The camera samples, project file, reference and film are available for a separate model test. The automated tests check the timing, orbit endpoints and light settings. The pixel comparisons above come from the recorded render session.
