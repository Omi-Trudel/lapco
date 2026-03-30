

## Sort Routes & Equal Card Heights on Demo Page

### Changes in `src/pages/Demo.tsx`

**1. Sort routes: bold (Sprint 1) first, then the rest**

Add a sort helper that partitions each card's routes so `SPRINT_1_ROUTES` entries appear first, preserving relative order within each group.

**2. Equal card heights across all 5 process cards**

Change the process cards row from `flex` to a CSS grid with 5 equal columns (with arrows placed via absolute/pseudo or interleaved). Alternatively, keep the flex layout but add `h-full` and `flex flex-col` so all cards stretch to the tallest card's height, pushing the feature links section to fill remaining space with `flex-1`.

### Technical Details

- Create a `sortRoutes` function: `(routes) => [...routes].sort((a, b) => SPRINT_1_ROUTES.includes(b) - SPRINT_1_ROUTES.includes(a))`
- Apply it in both the process categories and utility categories route lists
- On the process row wrapper `div`, add `items-stretch` to ensure equal height across flex children
- On each card's outer wrapper, add `flex-1` + `h-full` and ensure the inner card also uses `h-full flex flex-col`
- The feature links `div` gets `flex-1` to push content to fill remaining space, keeping cards aligned

