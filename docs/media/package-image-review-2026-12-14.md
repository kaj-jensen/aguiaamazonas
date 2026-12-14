# Package-image review — 14 December 2026

Reviewed the eight package covers and their 32 supporting gallery photographs in the GitHub-backed source. Compared file assignments, normalized image pixels and coarse image similarity, and visually inspected the complete set to catch differently named copies and alternate crops.

No image is assigned to different packages. Each English/Portuguese pair intentionally uses the same media for the same package. The survival feature intentionally matches its own catalogue card. Collection pages intentionally reuse the corresponding package cover.

| Package | Cover subject | Review |
| --- | --- | --- |
| Full Day Amazon Experience | Small expedition boat in warm river light | Retained; a clear human focal point and a distinct river scene. |
| Jardim Maravilha Escape, 2 days | Travellers heading into the forest by boat | Retained; communicates the journey and local experience. |
| Jardim Maravilha Discovery, 3 days | Forest-lined waterway and exposed roots | Retained; calm, detailed view distinguishes this stay. |
| Jardim Maravilha Deep Amazon Adventure, 4 days | Forest waterfall | Retained; highlights the longer itinerary's waterfall trek. |
| Rio Negro Explorer Cruise, 3 days | Traditional regional boat | Retained; now has responsive variants and explicit dimensions. |
| Anavilhanas Expedition Cruise, 4 days | Canoe and luminous sunset reflections | Replaced the dark portrait cover with a brighter landscape editorial refinement. |
| Amazon Survival Experience | Mosquito-netted hammock camp in warm light | Retained from the preceding website change. |
| Jaú National Park Safari | Aerial rainforest, sandbanks and waterways | Retained; now has responsive variants and explicit dimensions. Alt text describes visible scenery without asserting an unverified exact shoot location. |

The cruise comparison's two package cards now use the boat and sunset covers rather than a small documentary vessel snapshot and a cabin interior. Original gallery photographs remain available on their own package pages.

## Validation

The production build passed, including the 53-page site audit, script policy checks, four error-handling tests and all 16 desktop/mobile Chromium tests. Additional browser checks at 1440px and 390px loaded all eight covers and all 32 gallery images on every package in both languages, checked matching tour/social images, distinct catalogue covers, responsive sources, image proportions on the cruise comparison and horizontal overflow. A final normalized-pixel comparison found no image reused across different packages.

Visual review files are saved in the owner's `outputs/package-image-review-2026-12-14/` folder as `package-covers.png` and `cruise-comparison.png`.

## New responsive derivatives

- `public/images/tours/rio-negro-regional-boat-{600,1000}.webp`: resized copies of the existing website cover, at 600 × 400 and 1000 × 667.
- `public/images/tours/amazon-river-aerial-{600,1000}.webp`: resized copies of the existing website cover, at 600 × 750 and 1000 × 1250.
- `public/images/tours/rio-negro-sunset-landscape-{600,1000,1400}.webp`: the new sunset cover at 600 × 400, 1000 × 667 and 1400 × 933. Metadata is stripped.

## Sunset source and method

Built-in image_gen edit of `public/images/tours/rio-negro-sunset.webp`, the existing licensed “Sunset over Rio Negro with Silhouetted Fishing Boat” photograph by Jean Gc, photographed in Manaus, Amazonas. Source: https://www.pexels.com/photo/sunset-over-rio-negro-with-silhouetted-fishing-boat-28587113/. License: https://www.pexels.com/license/.

The result is an AI-assisted landscape reinterpretation with warmer reflections and clearer dusk detail. It illustrates river travel and is not an unaltered documentary photograph or evidence of a particular trip. No cruise vessel was added. The original photograph and earlier website asset remain preserved. The generated master is in the owner's `Video/Refined package images/rio-negro-sunset-landscape.png`.

## Exact sunset prompt

Use case: lighting-weather.
Asset type: attractive landscape cover photograph for the four-day Rio Negro / Anavilhanas Amazon river cruise on the Águia Amazonas website.
Edit target: the supplied licensed real photograph of a small fishing canoe silhouetted on the Rio Negro at sunset. Preserve the photograph's actual people, small canoe, forest shoreline, clouds and water patterns; do not introduce any new subject.
Primary request: make a tasteful, more inviting editorial landscape version of this real sunset photograph. Use a wide 3:2 landscape crop of the existing central part of the portrait photo, keeping the small canoe entirely visible in the lower central part, the forest shoreline near the middle, luminous warm copper reflections on the river, and enough of the pink-orange sky and dark cloud shapes to feel spacious. The central existing view contains all required content; no new scenery is needed.
Light and finish: recover shadow detail in the river and shoreline without losing the honest dusk atmosphere, brighter warm reflections, natural pink and amber sky, clear fine ripples, balanced gentle contrast, elegant editorial travel photography. Make the image easier to read on a small package card without artificial HDR, harsh saturation or fake dramatic weather. Restore clarity carefully, retaining natural photographic texture.
Constraints: this remains the same real sunset view. No added riverboat, cruise ship, people, animals, lodge, buildings, mountains, sun disc, palm trees or artificial lights. Do not change the small fishing canoe into a cruise boat, change the real shoreline or move the existing people. No captions, logos or watermark. Keep canoe and horizon legible in centered 16:9 and 3:2 crops. Output only the edited photograph, in landscape 3:2 composition.

