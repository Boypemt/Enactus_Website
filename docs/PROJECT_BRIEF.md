# Project brief — Enactus CMU website

## What this site is for
A small "company-style" website for the **Enactus CMU** student team at Chiang Mai University.
It must make people **trust the team quickly** and know **what to do next**.

## Who visits and what each needs
| Visitor | What they want to know | Main action |
|---|---|---|
| **Community members / community enterprises** (often older, on a phone, Thai only, not used to websites) | Who are these students? Are they real and connected to the university? What have they done with a community like ours? | Contact the team |
| **CMU students** (recruits) | What does the team do? Do I need to be a business student? What will I learn? | Join the team |
| **University, sponsors, partners** (CMU staff, Rakkaew Foundation, companies) | Is the team credible? Does it have results and awards, and real community work? | Contact / support a project |
| **Enactus network / judges** (often English) | Team profile, projects, achievements | Read the projects |

## Key messages (in this order)
1. We are a CMU student team that uses **business** to solve **community and environmental problems**.
2. The work is real: there is a partner community (Ban Sang, Mae Rim) and a project (CMU WhyWaste).
3. Others recognise it: Platinum (Early Stage League) at the National Exposition 2025, and representing Thailand at the Enactus World Cup 2025.
4. Anyone can take part: communities, students from any faculty, and supporters.

## Tone
Warm, plain and confident, like a trusted university team talking to a village headman.
- No startup jargon. Explain "Social Enterprise", "Early Stage", "Circular Economy" and similar terms the first time they appear.
- No hype words like "ปฏิวัติ", "ที่สุดในโลก" or "game-changing".

## Sitemap
| Page | TH path | EN path |
|---|---|---|
| Home | `/` | `/en/` |
| About us | `/about` | `/en/about` |
| Projects (list) | `/projects` | `/en/projects` |
| Project: CMU WhyWaste | `/projects/whywaste` | `/en/projects/whywaste` |
| Achievements | `/achievements` | `/en/achievements` |
| Join us | `/join` | `/en/join` |
| Contact | `/contact` | `/en/contact` |
| 404 | — | — |

## Success criteria
- A community member on a cheap Android phone can find **who we are** and **how to contact us** within 10 seconds.
- Lighthouse mobile scores: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95.
- The page weighs under 1 MB on first load, excluding the hero photo, which should be under 250 KB as AVIF/WebP.
- Every award shown links to its public source.
- No invented content anywhere (see the golden rules in CLAUDE.md).

## Out of scope (v1)
- No CMS, login, backend or database.
- No contact form backend: "Contact" uses links (Facebook/LINE/email) and a Google Form link once the team provides one.
- No blog/news section; it can come in phase 2.

## Data we have vs. data we are waiting for
- **Verified facts and copy** are in `docs/CONTENT.md`.
- **Still missing** (logo, photos, social links, founding year, impact numbers and so on) is listed in `docs/CONTENT_GAPS.md`. The site must look complete without these, and fill in automatically once they are added as data.
