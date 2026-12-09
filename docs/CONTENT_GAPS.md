# Content gaps — ask the team

The site works without these items. When one arrives, add it as data (see `docs/EDITING_CONTENT.md`) and tick it off here.

| # | Item | Where it goes | Blocks launch? |
|---|---|---|---|
| 1 | Official Enactus CMU / Enactus logo files (SVG) + OK from team lead to use them | `src/assets/brand/` | No (a text wordmark is used until then) |
| 2 | Exact Enactus yellow from the logo file | `--color-yellow` in `global.css` | No |
| 3 | Real photos: hero, WhyWaste work, team (with consent from everyone shown) | `src/assets/images/` | **Yes, at least a hero photo** (the LeafFrame works without one, but the site feels empty) |
| 4 | Official social links (Facebook, Instagram, LINE OA) and team email | `src/data/site.ts` | **Yes, at least one contact channel** |
| 5 | Recruitment form link and next round date | `src/data/site.ts` → `recruitment` | No |
| 6 | Year the team started; official affiliation (club or Student Development Division team) | About page | No |
| 7 | WhyWaste results: leaves collected, plates made, income for community (with a source) | `whywaste` entry → `results` | No (the block stays hidden) |
| 8 | Correct sub-district of Ban Sang community (ต.บ้านซาง or ต.ขี้เหล็ก) | `whywaste` entry → `community.district` | No |
| 9 | World Cup 2025 round result | `worldcup-2025` award | No |
| 10 | Team member / advisor list (people who agree to be shown) | `src/content/team/` (phase 2) | No |
| 11 | Confirm the 4-step "how we work with communities", **and the Thai heading for the block** (CONTENT.md names it in English only; `src/data/home.ts` → `howWeWork.title` currently reads "เราทำงานกับชุมชนอย่างไร") | Home Steps block, flag `showHowWeWork` | No (hidden until confirmed) |
| 12 | Answers to the FAQ on time commitment and cost | Join FAQ | No (the rows stay hidden) |
| 13 | Domain name (e.g. enactuscmu.com or a cmu.ac.th subdomain) | Vercel + `site` in `astro.config` | No (the vercel.app domain works) |
| 14 | Approval from team lead / advisor to publish the site publicly | — | **Yes** |
| 15 | Is CMU WhyWaste still running? The `status` of the project is set to `active` because the team competed with it in Sep 2025; CONTENT.md does not say. | `src/content/projects/whywaste.{th,en}.md` → `status` | No |
| 16 | Confirm the four Thai headings on the About page. CONTENT.md names the blocks in English only ("Our team", "Enactus worldwide", "Enactus in Thailand", "Our journey"), so `src/data/about.ts` renders them as ทีมของเรา, Enactus ทั่วโลก, Enactus ในประเทศไทย and เส้นทางของเรา | `src/data/about.ts` | No (they name a block and make no claim) |
