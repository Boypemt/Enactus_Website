# Content gaps — ask the team

The site works without these items. When one arrives, add it as data (see `docs/EDITING_CONTENT.md`) and tick it off here.

| # | Item | Where it goes | Blocks launch? |
|---|---|---|---|
| 1 | Official Enactus CMU / Enactus logo files (SVG) + OK from team lead to use them | `src/assets/brand/` | No (a text wordmark is used until then) |
| 2 | Exact Enactus yellow from the logo file | `--color-yellow` in `global.css` | No |
| 3 | Real photos: hero, WhyWaste work, team (with consent from everyone shown). The hero photo has a size to hit: PROJECT_BRIEF allows it 250 KB as AVIF or WebP, and the Lighthouse page-weight budget in `lighthouserc.json` is the 1 MiB page plus exactly that 256 KiB, so a heavier hero fails CI. | `src/assets/images/` | **Yes, at least a hero photo** (the LeafFrame works without one, but the site feels empty) |
| 4 | Official social links (Facebook, Instagram, LINE OA) and team email | `src/data/site.ts` | **Yes, at least one contact channel** |
| 5 | Recruitment form link and next round date | `src/data/site.ts` → `recruitment` | No |
| 6 | Year the team started; official affiliation (club or Student Development Division team) | About page | No |
| 7 | WhyWaste results: leaves collected, plates made, income for community (with a source) | `whywaste` entry → `results` | No (the block stays hidden) |
| 8 | Correct sub-district of Ban Sang community (ต.บ้านซาง or ต.ขี้เหล็ก) | `whywaste` entry → `community.district` | No |
| 9 | World Cup 2025 round result | `worldcup-2025` award | No |
| 10 | Team member / advisor list (people who agree to be shown) | `src/content/team/` (phase 2) | No |
| 11 | Confirm the 4-step "how we work with communities", **and the Thai heading for the block** (CONTENT.md names it in English only; `src/data/home.ts` → `howWeWork.title` currently reads "เราทำงานกับชุมชนอย่างไร") | Home Steps block, flag `showHowWeWork` | No (hidden until confirmed) |
| 12 | Answers to the FAQ on time commitment and cost | Join FAQ | No (the rows stay hidden) |
| 13 | Domain name (e.g. enactuscmu.com or a cmu.ac.th subdomain) | Vercel + `site` in `astro.config` | No (the vercel.app domain works; `site` is the one place to change it — the sitemap, robots.txt, canonicals and share-card URLs all follow it) |
| 14 | Approval from team lead / advisor to publish the site publicly | — | **Yes** |
| 15 | Is CMU WhyWaste still running? The `status` of the project is set to `active` because the team competed with it in Sep 2025; CONTENT.md does not say. Nothing shows it: the flag `showProjectStatus` is false, so neither the card badge nor the facts-row cell renders. | `src/content/projects/whywaste.{th,en}.md` → `status`, flag `showProjectStatus` | No (hidden until confirmed) |
| 18 | The "Who can join" line. CONTENT.md marks it ⚠️ TEAM and drafts "นักศึกษา มช. ทุกคณะ ทุกชั้นปี / CMU students from any faculty and year", so nothing is shown yet. | `src/data/site.ts` → `join.whoCanJoin` | No (the block stays hidden) |

## Answered

| # | Item | Answer |
|---|---|---|
| 16 | The four Thai headings on the About page | Approved as written in the review of PR #9: ทีมของเรา, Enactus ทั่วโลก, Enactus ในประเทศไทย, เส้นทางของเรา. They are in `docs/CONTENT.md` → About, and `src/data/about.ts` no longer marks them. |
| 17 | The Thai field labels and block headings on the project pages | Approved as written in the review of PR #10: ปี, สถานะ and the three status words, and ปัญหา, วิธีการของเรา, ชุมชนที่ร่วมงาน, ผลลัพธ์, รางวัลและเวที, ภาพจากโครงการ. They are in `docs/CONTENT.md` — the labels in Global, the headings under Projects. |
| 19 | The four Thai block headings on the join page | Approved as written in the review of PR #14: สิ่งที่จะได้ทำและได้เรียนรู้, ใครสมัครได้, วิธีสมัครร่วมทีม, คำถามที่พบบ่อย, with their English pairs. They are in `docs/CONTENT.md` → Join us, and `src/data/join.ts` no longer marks them. |
