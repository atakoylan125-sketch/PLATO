# PLATO Clay 1 · Character standard

![Purple drives past the yellow defender on the court](Clay.png)

**Color identifies the character. Silhouette and movement tell us what they are doing.** Keep the same level of detail even in close-ups.

## Visual rules

- Give each actor one matte material. Set roughness to 0.89 and metalness to 0. Use no color maps or face textures.
- Shape the head as a single smooth oval. Leave out eyes, nose, mouth, ears, hair and gaze markers. Use head tilt and shoulder orientation to show direction.
- Keep the limbs continuous across joints. Use a simple volume for each hand and a rounded foot with a flat contact surface. Omit fingers, nails, shoes, fabric folds and joint markers.
- Leave uniforms, text, numbers, logos and accessories off the body. Give story props such as a ball or a glass their own 3D identities.
- Keep each actor’s color and identity consistent across shots. Allow light and shade to change naturally without introducing costume-like color bands.

| Actor | Color | Role in Palmetto |
| --- | --- | --- |
| A | Yellow `#ffbf36` | Defends the basket |
| B | Blue `#489dff` | Cuts to the rim and dunks |
| C | Purple `#b386ff` | Dribbles and throws the lob |

## Add an actor to a scene

[clay-human.js](../clay-human.js) depends only on Three.js. Units are meters, +Y points up and −Z points forward. The default standing height is about 1.82 meters. The scene controls the root position, height, color and pose.

```js
import { clayHuman, palette } from './clay-human.js'

const actor = clayHuman(scene, { color: palette[1], height: 1.82 })
actor.root.position.set(0, 0, -3)
actor.head.rotation.y = 0.3
```

The actor starts in a neutral standing pose. Drive the torso and head from your motion data. For each entry in `actor.sides`, pass local shoulder, elbow and hand positions to `side.arm`. Pass hip, knee and foot positions to `side.leg`. Update the corresponding joint markers to match. See [the basketball motion driver](../players.js) for a working example.

## Review checklist

1. Check front, side and close-up views. The silhouette should read as human without visible facial features.
2. Switch cameras at one instant. Confirm that actor colors, prop identity and contact timing stay consistent.
3. Watch foot placement, elbow and knee bends, and hand contact during motion.
4. Run `npm test` to check model identity, distinct colors, single materials, untextured heads and the default play. Add contact tests for new actions.

The model ID is `plato.clay/1`. The Alley-oop scene uses this version. Earlier PLATO scenes keep their original models.
