# PLATO · Palmetto

**[Watch the seven-second edit](Palmetto-Alley-Oop.mp4) · [Download PLATO](https://github.com/atakoylan125-sketch/PLATO/raw/refs/heads/main/Plato.html) · [Clay 1 character standard](docs/CLAY.md)**

![Blue catches the lob and dunks over a contest from Yellow](docs/Dunk.png)

PLATO is a 3D rehearsal tool for filmmakers. Place the cast, move the camera and cut between angles while the same play unfolds on a single set clock.

In this scene, Purple beats the defender with a crossover and floats a lob toward the rim. Blue cuts in from the left, catches the ball in midair and finishes with a one-handed dunk.

## Hang Time · A 12-second film

[Watch Hang Time](Hang-Time.mp4) · [Compare two lighting passes](Hang-Time-Light-Test.mp4) · [Reproduce the experiment](docs/HANG-TIME.md)

Freeze the catch and orbit the players through 360°. The camera returns to the same framing before the action resumes. Use the two sun controls to see how changing the light affects the same moment. The film includes court sounds. The interactive scene is silent.

## Try the scene

Download [Plato.html](Plato.html) and open it in a browser with WebGL 2 support. The file includes the code, fonts and set. GitHub displays the source, so open the downloaded copy to run the scene.

Press **Space** to play or pause. Select **Camera → Play highlights → Dunk** to jump to 3.97 seconds on the set clock. Then switch angles. The edited shot slows down at the rim, so its timecode differs from the other views. The set clock keeps the action in sync.

| Key | View | Duration |
| --- | --- | --- |
| 1 | Edit · Seven shots with a quarter-speed finish | 7 s |
| 2 | Track · Side tracking shot | 5 s |
| 3 | Wide · Full court | 5 s |
| 4 | Base · Baseline | 5 s |
| 5 | Rim · Above the basket | 5 s |

In **Blocking**, select A, B or C and drag the path points. In **Camera**, use WASD to move, Q and E to lower or raise the camera and the mouse to look around. Press **K** to save a camera keyframe. Choose **Export** to render the current shot. The silent preview contains 210 frames at 1280 × 720 and 30 fps.

## Build and run

Install Node.js, npm and Python 3, then run the following commands from the repository root.

```sh
npm ci
npm test
npm run build
python3 preview.py
```

Open [Alley-oop](http://127.0.0.1:8794/Plato.html) or [Hang Time](http://127.0.0.1:8794/Plato.html?scene=hangtime). The preview server only accepts local connections. Rebuild the HTML after editing the source.

| File | What it controls |
| --- | --- |
| [clay-human.js](clay-human.js) | Reusable faceless, single-color character geometry |
| [players.js](players.js) | Joint poses, footwork, reach and hand contact |
| [attack.js](attack.js) | Player paths, passes, rebounds and set time |
| [hang-time.js](hang-time.js) | The orbit, frozen set clock and reference lighting |
| [views.js](views.js) | Camera paths, cuts and keyframes |
| [blocking.js](blocking.js) | The shared 3D scene and overhead path editor |
| [test.mjs](test.mjs) | Timing, contact, rim clearance and character checks |

## What the tests cover

The tests sample the default five-second play at 5,001 instants, one millisecond apart. They check hand-to-ball distances and approximate clearances around the floor, hoop and selected body parts.

The play uses authored choreography. While a player holds the ball, it follows the player. Changing a path does not automatically replan the dunk target, camera paths or cuts. Check contact and framing after large changes. PLATO does not yet generate motion from a screenplay.

This repository contains the Palmetto basketball project. Diner, World Memory and personal project saves are separate. See [third-party licenses](LICENSES.txt).
