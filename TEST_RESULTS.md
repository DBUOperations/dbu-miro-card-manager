# V1.4 — Tag 2 Awards verification

- Baseline V1.3: 90/90 tests passed.
- V1.4: 91/91 tests passed (Node.js 22.16.0, simulated Miro SDK).
- Added four Tag 2 awards with unique IDs; all previous IDs and assets retained.
- All four new PNGs match decoded supplied WebP RGBA pixels exactly (1254 x 1254).
- Core and panel code changes are cache/version strings only. Grouping, frame behavior, levels, Repair, API consumption and four-award limit are unchanged.
- Tag 2 gallery, independent award IDs, mixed-day awards, removal, repair and level preservation verified locally.
- Overlay package for existing V1.3 installation; tests used V1.1 + V1.2 + V1.3 + V1.4. Keep existing style.css and assets. Live Miro not verified.
