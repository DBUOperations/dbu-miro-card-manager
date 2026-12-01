# V1.6 — API error detection hotfix

- 97/97 local tests passed (simulated Miro SDK).
- Existing 92 tests plus five regression cases.
- Item IDs containing 429 no longer trigger false rate-limit detection; explicit HTTP/status 429 and documented SDK rate-limit text remain blocked.
- Original rate-limit exception is logged; original Level error is retained as cause.
- No change to award catalog, assets, card grouping, Repair, level writes, usage accounting, retry policy or storage.
- Cache/version identifiers updated.
- Overlay only: upload to existing V1.5 repository; retain all existing files, including assets and style.css.
- Not tested against live Miro. Original error from reported incident not yet available, so this does not establish its root cause.
