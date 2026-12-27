## Phase 2.1 | Current tuning

Eye heights 1.68 and 1.57 m. Bob amplitude reduced from 14 to 5 mm. Roll limited to 0.085 rad. Chase arms start at 3.32 and 3.8 m. Heading and ground damp at 16 and 18 per second. Shortened look-ahead and narrowed cockpit fallback to 1.2 m for tight corners. Free look still drives viewing angle only. Limits include immediate obstruction contraction, imperfect occlusion and residual transitions close to walls.

---

# Free-roam cameras

C or the on-screen button toggles the requested view without mutating the ride state. cockpit.ts handles eye height, free look, grade smoothing and instrument animation. Exterior meshes hide at the eye. The pause sliders control FOV (60?90 degrees) and extra chase distance (0?3 m).

garage.ts follows the heading with speed-dependent look-ahead, slope correction, portrait clearance and damped arm extension. Samples at 25 cm intervals shorten the boom for world blockers and AI bodies. Below 2.25 m it temporarily uses the cockpit. Thin decorative props without colliders can intrude. Avoid relying on this client camera for fair play. Future server rules must withhold hidden actors and restrict aerial mode to free roam.
