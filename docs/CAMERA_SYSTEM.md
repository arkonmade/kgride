## Competitive review

First-person and chase views remain available. Room mode suppresses overview entry and minimap relocation. The server filters contact independently of camera orientation. Pausing locally brakes while match time continues. Camera clearance and both historical 5/10 camera ratings remain open.

---

## Phase 2.2

Eye view uses 84% of slope pitch capped at 0.19 radians, a smaller neutral downward offset, raised grips and a roll cap of 0.055 radians. Chase heading damping rate increased from 16 to 19. Look-ahead shifts into a lean and the arm widens slightly while turning. Three probes span 28 cm for near-wall clearance. Below 1.6 m usable space the view temporarily falls back to cockpit. The existing view toggle remains presentation-only. Abrupt occlusion changes can still be visible.

---

## Phase 2.1 | Current tuning

Eye heights 1.68 and 1.57 m. Bob amplitude reduced from 14 to 5 mm. Roll limited to 0.085 rad. Chase arms start at 3.32 and 3.8 m. Heading and ground damp at 16 and 18 per second. Shortened look-ahead and narrowed cockpit fallback to 1.2 m for tight corners. Free look still drives viewing angle only. Limits include immediate obstruction contraction, imperfect occlusion and residual transitions close to walls.

---

# Free-roam cameras

C or the on-screen button toggles the requested view without mutating the ride state. cockpit.ts handles eye height, free look, grade smoothing and instrument animation. Exterior meshes hide at the eye. The pause sliders control FOV (60?90 degrees) and extra chase distance (0?3 m).

garage.ts follows the heading with speed-dependent look-ahead, slope correction, portrait clearance and damped arm extension. Samples at 25 cm intervals shorten the boom for world blockers and AI bodies. Below 2.25 m it temporarily uses the cockpit. Thin decorative props without colliders can intrude. Avoid relying on this client camera for fair play. Future server rules must withhold hidden actors and restrict aerial mode to free roam.
