# 001 — Crossfade the tracking state icon

- **Status**: DONE
- **Commit**: unversioned workspace
- **Severity**: LOW
- **Category**: Missed opportunities / state indication
- **Estimated scope**: 1 file, about 25 CSS lines

## Problem

The tracking control changes between pause and play by switching `display`, so the state teleports even though this is an occasional, reversible action where motion can clarify the change.

```css
/* popup.css:172 — current */
.tracking-button .play-icon,
.tracking-button[aria-pressed="false"] .pause-icon {
  display: none;
}

.tracking-button[aria-pressed="false"] .play-icon {
  display: block;
}
```

## Target

Keep both authored SVGs in the same grid cell and crossfade them with an interruptible CSS transition. Animate only `opacity` and `transform`, use the existing strong ease-out curve, stay inside the 100–160ms small-control budget, and preserve a 100ms opacity-only state cue under reduced motion.

```css
/* target */
.tracking-button svg {
  grid-area: 1 / 1;
  transition: opacity 140ms var(--ease-out), transform 140ms var(--ease-out);
}

.tracking-button .play-icon {
  opacity: 0;
  transform: scale(0.95);
}

.tracking-button[aria-pressed="false"] .pause-icon {
  opacity: 0;
  transform: scale(0.95);
}

.tracking-button[aria-pressed="false"] .play-icon {
  opacity: 1;
  transform: scale(1);
}
```

## Repo conventions to follow

- Motion tokens live in `popup.css:22-23`; reuse `--ease-out`.
- Button press feedback in `popup.css:659-663` already uses `transform: scale(0.97)` and must remain unchanged.
- Reduced-motion handling lives in `popup.css:665-684`; keep opacity feedback but remove icon scaling there.

## Steps

1. Replace the `display` state rules in `popup.css` with overlapping opacity/scale states.
2. Add the icon transitions to the existing reduced-motion branch as opacity-only feedback.
3. Mark this plan DONE after mechanical and visual verification.

## Boundaries

- Do NOT touch tracker logic or SVG paths.
- Do NOT animate the live dot, chart geometry, row layout, or any layout property.
- Do NOT add dependencies or JavaScript animation loops.
- If the referenced selectors have drifted, STOP and report instead of improvising.

## Verification

- **Mechanical**: run `npm run check`; all syntax checks and analytics tests must pass.
- **Feel check**: toggle tracking repeatedly and confirm:
  - pause and play crossfade without a blank frame or doubled opaque state;
  - rapid clicks retarget from the current state instead of restarting a keyframe;
  - the button's existing 0.97 press response remains subtle;
  - with reduced motion, icon scaling is removed while the 100ms opacity cue remains.
- **Done when**: both icons occupy one grid cell, only opacity/transform animate, and no animation runs while the user is idle.
