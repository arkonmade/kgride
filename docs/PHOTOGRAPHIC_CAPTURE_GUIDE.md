# Smartphone field card | KG 17 Avenue, Remera

**Start with 30–40 original photos of one 20–30 m frontage near B.** Use a permitted public pavement, daylight and a quiet period. Review these files for overlap and image quality before attempting the 155 m route. Do not start a survey or approach restricted gates without permission.

## Orientation

A–D follow the mapped road centreline from southwest to northeast. They are locator pins, **never standing positions**. Verify actual pavement continuity, crossings and access in person. Pause or abandon a segment where safe, permitted views are unavailable.

|Station|Latitude, longitude|Approximate chainage|
|---|---|---:|
|A|−1.952546, 30.114442|0 m|
|B|−1.952203, 30.114803|55 m|
|C|−1.951974, 30.115073|94 m|
|D|−1.951634, 30.115504|155 m|

```text
                    Shops / northwest
  A  o → o → o → o → B → o → o → C → o → o → o → D
     ↘   ↓   ↙       ↓   ↘   ↓       ↙   ↓   ↘
  ─────────────── KG 17 Avenue ─────────────────────
     ↗   ↑   ↖       ↑   ↗   ↑       ↖   ↑   ↗
     o ← o ← o ← o ← o ← o ← o ← o ← o ← o ← o
                Arena / southeast
```

The arrows indicate example sightlines and walking directions, not a crossing plan. Keep to a continuous path. Only use a designated crossing where safe and lawful. Never step into traffic to match a pin. Move forwards, stop to shoot and check surroundings before moving again.

## First pass

1. Clean the lens. Use the main 1× rear lens at native resolution, landscape, high-quality JPEG and normal photo mode. No panorama, portrait blur, digital zoom, filters or lens switching. Save originals with metadata. If possible lock exposure, focus and white balance and use 1/500 s or faster in good light. Prefer consistent bright overcast light, avoiding rain, harsh reflections and events.
2. From the opposite pavement take 16–20 frames about 1.5 m apart at a constant chest or eye height. Keep the same building section visible in successive shots. Target 80% horizontal overlap. Shorten spacing when close. Step sideways between shots rather than pivoting at a single point.
3. Return along the same path with 10–14 obliques about 20–30° off normal. Add 4–6 views linking corners, door recesses, adjacent walls and kerb contact. Include upper and lower rows with about 70% vertical overlap if one frame cannot fit. Keep three unprocessed views aside for comparison.
4. Zoom in on the files to check mortar edges, lettering and motion blur. Retake frames blocked by moving vehicles. Avoid faces, plates and private interiors. Make a note of reflections and repeating panels. Do not send files to a cloud reconstruction service.

## Only after the pilot passes

Allow 78–105 photos toward the arena along A–D, 60–80 back toward shops if a second pavement is available and 25–45 extra oblique and pavement views. Budget 163–230 frames, increasing overlap wherever necessary. Capture detail across the junction from safe positions. Include kerb ends, drainage, steps, road markings, planters and building bases. Keep a fixed visible feature in adjoining shots. Ground images can recover visible walls and side returns. Hidden roof geometry, parapet depth, rear structures and courtyards need separate access, authorized elevated imagery or plans. No drone capture requested.

## Survey and handoff

- Record date, station, facing direction, lens, phone model, weather, approximate camera height and permissions. Retain original GPS when safe. Phone positions are rough priors, not survey control.
- If authorized, measure two visible distances on accessible fixed features such as paving joints, with units and endpoint close-ups. Do not measure across lanes. For registration obtain at least four distributed surveyed XYZ points, preferably spanning different heights, plus two independent checks. Record horizontal and vertical datum and accuracy. Mark the corresponding pixel observations. Without them keep output in relative coordinates.
- Store privately outside the repository and Vite root. Use a folder named KG17_YYYYMMDD with originals/outbound, originals/return, heldout, controls.csv, notes.txt and rights.txt. Keep originals unchanged. Never put private capture under public or data served by Vite. Share only authorized files through an agreed private channel.
- Confirm landowner, venue and applicable local photography conditions first. If challenged, stop. Obtain consent or exclude identifying content. Restrict access, mask sensitive content before sharing and define deletion dates. See [data protection guidance](https://dpo.gov.rw/fileadmin/DPO/ComplianceTools/--GUIDANCE_ON_PERSONAL_DATA_PROTECTION_AND_MEDIA.pdf) and [aviation permits](https://www.caa.gov.rw/service-details/uas-actvity-permit).

## Phase 6.9.3 | Kigali pilot

## Current owner assignment · 36 photos

Use station B above near KG 17 at approximately −1.952203, 30.114803. Select one publicly visible shop frontage from a safe public pavement opposite it, outside the venue gates. Verify access on site. If blocked, skip it. No need to cross the road, approach a gate or use a drone.

1. Photograph a 20–30 m stretch. Take 18 overlapping straight-on images at roughly 1–1.5 m steps. Move only while looking where you walk. Stop to photograph. Keep about 80% overlap, reducing spacing if necessary.
2. Take eight obliques from each direction at 20–30° while moving laterally, keeping the same doorway, corners, base and roofline in successive shots. Add two linking images at the ends. Avoid zoom, mixed lenses, faces, plates and private interiors. Use one consistent landscape orientation and exposure.
3. Retain original JPEGs and GPS when permitted. Record station, direction, camera height, date, permissions and two safe known distances with identifiable endpoints. No measurements in the road. A full metric registration needs separate surveyed controls later.
4. Copy only the 36 authorized files locally to C:\Users\iwmvi\KGRide-Private\KG17\originals, named KG17_001.jpg through KG17_036.jpg in walking order. Put notes and rights one folder above. **Do not upload to the web, Git, public or the repository.** No remote transfer needed.
5. From KGRide run **py experiments/capture693/pilot.py check**. Inspect quality.json in KG17. Retake blurry frames and bridge weak pairs. Add side views if rotation dominates, frames fail to register or a surface is always hidden. Leave driveways or inaccessible surfaces unresolved when safe coverage is impossible. The next owner action is the local file handoff only.
