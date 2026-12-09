# Nautilus Sextant

A 2D underwater logic game built with HTML5 Canvas and JavaScript.

## Goal
Adjust the ballast to align the mirror. Wait for a gap in the moving shoal, then guide your vessel safely to the next rig.
## How to play

Open `index.html` in a browser. Use the ballast controls to point the gold
mirror arm at the diamond. Watch the moving fish and launch when you see
a gap. Reach the beacon to unlock the next chart.

| Action | Control |
|---|---|
| Turn the mirror | Left / Right arrow or − / + Ballast |
| Switch lanes at a fork | L or the lane button |
| Launch | Space with the canvas focused, or Chart lane |
| Pause or resume | P or the Pause / Resume button |
| Retry the current level | Restart |

## The five charts

1. **First Sounding** — Learn to align the mirror and cross safely with no timer.
2. **Pressure Shelf** — Dock at a relay and realign as the temperature changes.
3. **The Divided Trench** — Choose between two passages with separate shoals.
4. **Countercurrent** — Each ballast adjustment turns the next mirror in the opposite direction.
5. **The Last Meridian** — Navigate two forks with linked mirrors and 18 seconds to leave each rig.

## Verification

Open `tests.html` in a browser to run the checks. All six passed:
mirror wraparound, blocking an unaligned launch, relay arrival,
pressure timer reset, keeping the next chart hidden at a relay,
and stopping the vessel after a shoal collision.