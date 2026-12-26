<h1 align="center">Cove</h1>

<p align="center">Shape a pool, tap the water and watch the villa’s reflection bend around the ripples.</p>

<p align="center"><a href="https://djordje3002.github.io/Cove/"><strong>Design a pool ↗</strong></a> &nbsp; · &nbsp; WebGL · Canvas 2D · JavaScript</p>

[![Cove’s rounded pool with a jade finish, entry steps and a ripple on the terrace](pool.jpg)](https://djordje3002.github.io/Cove/)

*The preview image shows the Canvas 2D fallback. Open the live demo in a WebGL browser to interact with the water shader.*

[Water shader](#how-the-water-works) · [Run locally](#run-locally) · [Source files](#project-files)

## One pool across three views

Choose an **L-shaped** pool. Open **Views**, switch from **Terrace** to **Overhead**, then change the length in the designer. The outline, steps and waterline follow the same dimensions used by the construction replay and the downloadable estimate.

## Try a design

Scroll through **1 · Shape**, **2 · Finish** and **3 · Extras**. Each step has its own scroll position. The pool stays visible while the controls change. Use the numbered buttons to revisit a step or the **Continue** button to advance. Your selections stay with the pool throughout the preview.

1. Start with the default **8 × 4 m** rectangle. Choose **Rounded** and drag the length slider to see the walls, steps and water move together.
2. Open **Finish** and pair **Jade** with **Limestone**. Switch to **Extras** and turn on the massage jets.
3. Select the moon to see how the underwater lights change the look of the pool. Choose **Views** to inspect the finished design, then press **Esc** to return.
4. Scroll to **How we build** to watch the construction sequence. The five stages advance every 1.7 seconds. Pause playback, select a stage, or choose **View pool** after the fill.
5. In **Pool care**, move from June to December to see the cover close and read the seasonal guidance.
6. Return to **Pool designer**, choose **Extras** and select **View my design → Design summary → Download design** for a JPEG with the preview, dimensions, materials, extras and estimate.

## Inspect the finished pool

Select **Views** beside the estimate or **View my design** after Extras. The cover opens for inspection. Choose a camera, swipe horizontally or use the left and right arrow keys.

| Terrace | Corner | Overhead |
| --- | --- | --- |
| ![Terrace camera background](villa.jpg) | ![Raised corner background](corner.jpg) | ![Overhead background](aerial.jpg) |
| Front perspective | Elevated view of the steps and walls | Plan view with the selected length and width in proportion |

Each camera uses the same live geometry and its own day and dusk background images. Switching views crossfades the complete scene for 180 ms, keeping the pool fixed within each shot. With reduced motion enabled, the switch is immediate. You can switch lighting, show dimensions, and download the current angle from **Design summary**. The view returns to the previous step and cover position when you close it.

## The same terrace in two lighting conditions

| Day | Dusk |
| --- | --- |
| ![Sunlit terrace with limestone paving and an olive tree](villa.jpg) | ![Terrace at blue hour with warm architectural lighting](night.jpg) |

These are the background images. The browser draws the pool over the paving, so every combination can use the same set of camera backgrounds.

## Design options

| Control | Choices |
| --- | --- |
| Shape | Rectangle, rounded rectangle, oval or L-shape |
| Length | 5–12 m in 0.5 m steps |
| Width | 2.5–6 m in 0.5 m steps |
| Depth | 1–2 m in 0.1 m steps |
| Interior | Lagoon, Cobalt, Jade or Slate |
| Coping | Travertine, Limestone or Basalt |
| Extras | Entry steps, underwater lights, massage jets and automatic cover |

**Save design** stores one configuration in the current browser using `localStorage`. Saving again replaces it. To keep several versions or share a design, download each one as a JPEG. The designer runs entirely in the browser and needs no account or API key.

## How the water works

The designer uses a sticky panel with native scroll snapping. Buttons and scrolling share the same positions, so you can move between them without resetting the design.

Cove uses vanilla JavaScript and a custom GLSL fragment shader. The scene combines three camera projections with a pool rendered in perspective.

- **Shape transitions.** A signed distance function describes each pool outline. The renderer blends their values as you switch shapes and uses the distance to position the coping and waterline.
- **Sunlight and reflections.** Moving waves distort the reflected villa and the bright patterns on the submerged floor. The shader also accounts for depth, wall shadows, steps and the chosen finish.
- **Touch and pointer input.** The renderer projects screen coordinates onto the water plane. Up to six recent disturbances spread outward and decay over time.
- **Construction.** A shared progress value controls excavation depth, materials and water level, so playback uses the pool you designed.

If WebGL is unavailable, the Canvas 2D renderer draws a simplified version. With reduced motion enabled, Cove skips automatic construction playback and stops continuous wave movement.

## Run locally

Clone the repository and serve its root with any static HTTP server. For example, with Git and Python 3 installed, run the following commands.

```sh
git clone https://github.com/Djordje3002/Cove.git
cd Cove
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000). There are no packages to install and no build step for the live site.

### Create an offline copy

With Node.js 18 or newer, run the following command in the repository root.

```sh
node build.mjs
```

Open the resulting `Cove.html` directly in a browser. The script embeds the styles, scripts and the image assets in a single file. For development, use the local server so the WebGL textures load from the same origin.

## Project files

| File | Responsibility |
| --- | --- |
| [index.html](index.html) | Page structure, controls, logo and dialogs |
| [style.css](style.css) | Desktop and mobile layouts, transitions and motion preferences |
| [app.js](app.js) | Design options, estimates, construction playback, storage and JPEG export |
| [engine.js](engine.js) | Perspective projection, shader code, frame updates and pointer ripples |
| [fallback.js](fallback.js) | Canvas 2D rendering for devices without WebGL |
| [build.mjs](build.mjs) | Optional offline HTML packager |
| [villa.jpg](villa.jpg), [night.jpg](night.jpg), [water.jpg](water.jpg) | Original terrace images and water texture, generated with AI |

Additional camera backgrounds are stored in `corner.jpg`, `corner-dusk.jpg`, `aerial.jpg` and `aerial-dusk.jpg`.

## Static hosting

GitHub Pages serves the root of `main`. Keep the camera backgrounds, scripts and water texture at their relative paths when deploying a copy.

## Scope and estimates

The preview scales the pool to fit the screen. Use the dimension labels for measurements. The installation estimate combines sample UK rates with approximate surface area, depth, shape, materials and extras. The heating example uses a fixed annual rate per square metre and a lower rate when a cover is selected. The seasonal animation demonstrates a cover independently of that selection.

All costs are illustrative. A real project needs a site survey, engineering plans and local pricing.

[Design a pool ↗](https://djordje3002.github.io/Cove/) · [More interactive projects](https://github.com/Djordje3002#03--creative-development--3d)
