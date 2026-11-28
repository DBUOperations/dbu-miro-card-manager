# Verification — clean DBU release

- Node.js 22.16.0; simulated Miro Web SDK.
- 89/89 tests passed after updating obsolete tests for the current fixed ten-slot manual-only behavior and current group protection message.
- Removed unused root PNG copies, hidden historical award catalogue and its PNGs, and historical benchmarks/reports. The 21 current awards remain unchanged, with 16 unique source PNG files retained byte-for-byte.
- Existing production card geometry, grouping, frame management, SDK call behavior, levels, reset/repair/layers and UI styling were not changed. Version cache keys were bumped consistently.
- Repair logic for malformed or older-shaped cards is retained and tested; the app does not migrate OWG metadata or hidden awards.
- Live Miro deployment, iframe/font rendering and team authorization are not verified.
