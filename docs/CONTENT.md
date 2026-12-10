# Content — approved copy (TH / EN)

Rules:
- Use this copy as written. If wording must change to fit a layout, keep the meaning and the facts.
- A `⚠️ TEAM` mark means the team must confirm before launch. Build the block, but keep it behind a flag in `src/data/site.ts` (default `false`) until confirmed.
- Thai pages use Buddhist Era (พ.ศ.) years; English pages use CE.
- Sources are numbered `[S1]`… and listed at the bottom. Render them with `SourceLink`.

---

## Global
| Key | TH | EN |
|---|---|---|
| site.name | Enactus CMU | Enactus CMU |
| site.tagline | ทีมนักศึกษามหาวิทยาลัยเชียงใหม่ ที่ใช้ธุรกิจแก้ปัญหาชุมชนและสิ่งแวดล้อม | A Chiang Mai University student team using business to solve community and environmental problems |
| nav.home | หน้าแรก | Home |
| nav.about | เกี่ยวกับเรา | About |
| nav.projects | โครงการ | Projects |
| nav.achievements | ผลงาน | Achievements |
| nav.join | ร่วมทีม | Join us |
| nav.contact | ติดต่อเรา | Contact |
| nav.menu | เมนู | Menu |
| nav.close | ปิดเมนู | Close menu |
| nav.main | เมนูหลัก | Main menu |
| nav.footer | ลิงก์ทั้งหมดในเว็บไซต์ | All site links |
| nav.language | เลือกภาษา | Choose language |
| lang.th | TH | TH |
| lang.th.full | ภาษาไทย | Thai |
| lang.en | EN | EN |
| lang.en.full | ภาษาอังกฤษ | English |
| a11y.skip | ข้ามไปยังเนื้อหาหลัก | Skip to main content |
| a11y.newTab | (เปิดหน้าต่างใหม่) | (opens in a new tab) |
| source.label | ที่มา: | Source: |
| og.alt | ชื่อหน้านี้บนการ์ดสีเหลืองของ Enactus CMU | This page's title on the yellow Enactus CMU card |
| og.wordmark | Enactus CMU, มหาวิทยาลัยเชียงใหม่ | Enactus CMU, Chiang Mai University |
| about.founded | ก่อตั้งปี | Founded in |
| award.project | โครงการที่เกี่ยวข้อง | Related project |
| project.back | กลับไปหน้าโครงการ | Back to projects |
| project.year | ปี | Year |
| project.area | พื้นที่ | Area |
| project.status | สถานะ | Status |
| project.status.active | กำลังดำเนินงาน | Active |
| project.status.completed | เสร็จสิ้นแล้ว | Completed |
| project.status.planned | วางแผนไว้ | Planned |
| footer.support | ทีมได้รับการสนับสนุนจากกองพัฒนานักศึกษา มหาวิทยาลัยเชียงใหม่ และร่วมโครงการรากแก้ว – Enactus ของมูลนิธิรากแก้ว | Supported by the CMU Student Development Division and part of the Rakkaew – Enactus programme run by the Rakkaew Foundation |
| footer.disclaimer | Enactus และโลโก้ Enactus เป็นเครื่องหมายการค้าของ Enactus | Enactus and the Enactus logo are trademarks of Enactus |
| partners.title | องค์กรที่เกี่ยวข้อง | Related organisations |
| channels.title | ช่องทางติดต่อทีม | Team channels |
| channels.open | เปิด | Open |
| channels.email | อีเมล | Email |
| channels.email.action | ส่งอีเมล | Send an email |
| channels.phone | โทรศัพท์ | Phone |
| channels.phone.action | โทร | Call |
| channels.none | ตอนนี้ติดต่อทีมผ่านกองพัฒนานักศึกษา มหาวิทยาลัยเชียงใหม่ | For now, contact the team through the CMU Student Development Division. |
| 404.title | ไม่พบหน้านี้ | Page not found |
| 404.body | ลิงก์อาจเปลี่ยนไปแล้ว ลองกลับไปที่หน้าแรก | The link may have changed. Try the home page. |
| 404.cta | กลับหน้าแรก | Go to home page |

`og.alt` is the alt text of the share card the build paints for every page
(`/og/<page>.png`), and `og.wordmark` is the line along the bottom of that
card. The card shows the page's own heading — its h1, not the short label the
nav uses — because a card is read on its own, with no site around it to say
what "ร่วมทีม" is about; the wordmark says who it is from and which university
they are at. The alt describes the card rather than naming the title, which
would then have to be kept in step in two places.

The rows between `nav.close` and `source.label` are the frame's own words
rather than page copy: the names of the landmarks a screen reader announces and
the two language labels. They live in `src/i18n/{th,en}.json` with the rest.

The `channels.*` and `partners.*` rows are shared by the footer and the contact
page, which say the same two things in the same words — one string, so the two
cannot drift (CLAUDE.md golden rule 2). They were `footer.partners` and
`footer.channels` until the contact page was built. `channels.open` is a verb
with a channel's name after it ("เปิด Facebook"); the four rows after it were
approved in the task prompt `docs/prompts/11-join-contact.md`.

The `about.founded`, `award.project` and `project.*` rows are field labels
rather than copy from a source: this file named the fields in English only, and
the team approved the Thai wording in the review of PR #10. `award.project`
labels the link from an award to the project it was given for, and is the same
kind of label; it follows the wording they approved. The block headings on the project page
are approved with them, and are listed under Projects below.

---

## Home `/`

**Hero** (tone: yellow, with LeafFrame)
| | TH | EN |
|---|---|---|
| kicker | ทีม Enactus มหาวิทยาลัยเชียงใหม่ | Enactus team at Chiang Mai University |
| h1 | ใช้ธุรกิจสร้างรายได้ให้ชุมชน ควบคู่กับการดูแลสิ่งแวดล้อม | Building community income, caring for the environment |
| lead | เราเป็นนักศึกษาจากหลายคณะ ทำงานร่วมกับชุมชนในภาคเหนือ เปลี่ยนปัญหาในพื้นที่ให้เป็นสินค้าและรายได้ที่ชุมชนดูแลต่อเองได้ | We work with communities in Northern Thailand to turn local problems into products and income they run themselves. |
| cta.primary | ดูโครงการของเรา | See our projects |
| cta.secondary | ร่วมทีมกับเรา | Join the team |
| image alt | (from the photo provided, e.g.) จานใบไม้ที่ชุมชนบ้านซางผลิต | (e.g.) Leaf plates made by the Ban Sang community |

**Awards strip** (tone: paper). There are three rows, each with a SourceLink:
| Year TH / EN | TH | EN | Source |
|---|---|---|---|
| 2568 / 2025 | รางวัล Platinum ประเภทโครงการใหม่ (Early Stage League) งาน Enactus Thailand National Exposition 2025 | Platinum award, Early Stage League, Enactus Thailand National Exposition 2025 | [S5] |
| 2568 / 2025 | รางวัลโครงการดีเด่น ภาคเหนือ | Outstanding Project, Northern Region | [S5] [S6] |
| 2568 / 2025 | ตัวแทนประเทศไทย ในรอบ Early Stage Pitches งาน Enactus World Cup 2025 | Represented Thailand in the Early Stage Pitches at the Enactus World Cup 2025 | [S7] [S6] |

**What is Enactus** (tone: mist)
| | TH | EN |
|---|---|---|
| title | Enactus คืออะไร | What is Enactus? |
| body | Enactus เป็นเครือข่ายนักศึกษาระดับโลก ก่อตั้งในสหรัฐอเมริกาเมื่อปี 2518 (ค.ศ. 1975) ปัจจุบันมีเครือข่ายใน 6 ทวีป นักศึกษาใช้ความรู้ด้านธุรกิจและนวัตกรรม ทำโครงการที่สร้างรายได้และแก้ปัญหาสังคมไปพร้อมกัน ในประเทศไทยดำเนินงานโดยมูลนิธิรากแก้ว ในชื่อ "โครงการรากแก้ว – Enactus" | Enactus is a global student network founded in the United States in 1975, now active on six continents. Students use business and innovation to run projects that earn income and solve social problems at the same time. In Thailand it runs as the "Rakkaew – Enactus" programme of the Rakkaew Foundation. |
| name meaning (3 short rows) | **En**trepreneurial — คิดแบบผู้ประกอบการ · **Act**ion — ลงมือทำจริง · **Us** — นักศึกษา อาจารย์ และภาคธุรกิจร่วมกัน | **En**trepreneurial — think like a business · **Act**ion — take real action · **Us** — students, academics and business leaders together |
| sources | [S1] [S3] | [S1] [S3] |

**Who we work with** (AudiencePaths, tone: paper). There are three rows, each with an icon, a title, one sentence and one button:
| For | TH title / text / button | EN title / text / button | Button target |
|---|---|---|---|
| Communities | สำหรับชุมชน / มีปัญหาในพื้นที่ หรือมีของดีที่อยากพัฒนาให้ขายได้ คุยกับเราได้ / ติดต่อทีม | For communities / Have a local problem, or a local product you want to sell better? Talk to us. / Contact the team | `/contact` |
| Students | สำหรับนักศึกษา มช. / อยากลงมือทำโครงการจริงกับชุมชน ไม่จำเป็นต้องเรียนบริหาร / ดูวิธีร่วมทีม | For CMU students / Want to work on real projects with communities? You don't need to study business. / How to join | `/join` |
| Partners | สำหรับองค์กรและผู้สนับสนุน / ร่วมสนับสนุนโครงการที่สร้างรายได้ให้ชุมชนอย่างยั่งยืน / คุยเรื่องความร่วมมือ | For organisations and supporters / Support projects that create lasting income for communities. / Talk about partnering | `/contact` |

**Featured project** (tone: mist): use the CMU WhyWaste summary (see Projects) with the button "อ่านเรื่องโครงการ / Read about the project".

**How we work with communities** (Steps, tone: paper) ⚠️ TEAM. This is the general Enactus approach; ask the team to confirm it matches what you actually do.
| # | TH | EN |
|---|---|---|
| 1 | **ฟังจากชุมชน** — ลงพื้นที่ คุยกับคนในชุมชน เข้าใจปัญหาและทรัพยากรที่มี | **Listen** — visit, talk with residents, understand the problem and local resources |
| 2 | **ออกแบบร่วมกัน** — คิดสินค้าหรือบริการกับชุมชน ใช้ของที่มีในพื้นที่ | **Design together** — create a product or service with the community using local materials |
| 3 | **ทดลองขายจริง** — ทดสอบกับลูกค้าจริง ปรับจนขายได้ | **Test with real buyers** — sell to real customers and improve until it works |
| 4 | **ส่งต่อให้ชุมชน** — ชุมชนดูแลและหารายได้ต่อได้เอง | **Hand over** — the community runs it and keeps the income |

**CtaBand** (tone: forest)
| | TH | EN |
|---|---|---|
| title | อยากทำงานกับเรา? | Want to work with us? |
| body | ชุมชน นักศึกษา และองค์กรที่สนใจ ติดต่อทีมได้โดยตรง | Communities, students and organisations can contact the team directly. |
| actions | ติดต่อเรา (primary, onDark) · ร่วมทีม (ghost on dark) | Contact us · Join the team |

---

## About `/about`
The four Thai block headings below were approved by the team in the review of
PR #9; before that the page rendered them with a ⚠️, because this file named
the blocks in English only.

| | TH | EN |
|---|---|---|
| h1 | เกี่ยวกับ Enactus CMU | About Enactus CMU |
| lead | ทีมนักศึกษาหลายคณะของมหาวิทยาลัยเชียงใหม่ ที่ทำโครงการร่วมกับชุมชนภายใต้เครือข่าย Enactus | A multidisciplinary Chiang Mai University student team running community projects as part of the Enactus network |

**Our team**
- Heading TH / EN: ทีมของเรา / Our team
- TH: ทีมได้รับการสนับสนุนจากกองพัฒนานักศึกษา มหาวิทยาลัยเชียงใหม่ สมาชิกมาจากหลายคณะ เช่น คณะบริหารธุรกิจ และมีอาจารย์ที่ปรึกษาจากคณะวิทยาศาสตร์ กองพัฒนานักศึกษา และคณะสถาปัตยกรรมศาสตร์ [S5]
- EN: The team is supported by the CMU Student Development Division. Members come from several faculties, including Business Administration, with advisors from the Faculty of Science, the Student Development Division and the Faculty of Architecture. [S5]
- Founding year: ⚠️ TEAM. Do not show it until it is provided.
- Team members and advisors list: ⚠️ TEAM. Only show people who agree to be listed (name, faculty and role; photo optional).

**Enactus worldwide** [S1] [S2]
- Heading TH / EN: Enactus ทั่วโลก / Enactus worldwide
- TH: ก่อตั้งปี 2518 (ค.ศ. 1975) เป็นองค์กรไม่แสวงหากำไรในสหรัฐอเมริกา ขยายสู่ต่างประเทศในปี 2538 (ค.ศ. 1995) มีสำนักงานประเทศ 33 แห่ง และนักศึกษา Enactus ทั่วโลกสร้างโครงการและธุรกิจมาแล้วกว่า 75,000 โครงการ
- EN: Founded in 1975 as a US non-profit, Enactus expanded internationally in 1995. It has 33 independent country offices, and Enactus students worldwide have launched more than 75,000 projects and businesses.
- Values: ความซื่อตรง (Integrity) · ความมุ่งมั่น (Passion) · นวัตกรรม (Innovation) · การร่วมมือ (Collaboration). Render this as a simple list, not an all-caps row.

**Enactus in Thailand** [S3]
- Heading TH / EN: Enactus ในประเทศไทย / Enactus in Thailand
- TH: ในประเทศไทย มูลนิธิรากแก้วดำเนินงาน "โครงการรากแก้ว – Enactus" ให้มหาวิทยาลัยทั่วประเทศนำความรู้ของนักศึกษาและอาจารย์ไปพัฒนาชุมชน ทั้งด้านเศรษฐกิจ สังคม และสิ่งแวดล้อม ตามเป้าหมายการพัฒนาที่ยั่งยืน (SDGs) กิจกรรมหลักมี 3 อย่าง คือ เวิร์กช็อปพัฒนาทีม (EmpowerU), การประกวดระดับประเทศ (National Exposition) และการแข่งขันระดับโลก (World Cup)
- EN: In Thailand, the Rakkaew Foundation runs the "Rakkaew – Enactus" programme, helping universities apply student and faculty knowledge to community development (economic, social and environmental) in line with the SDGs. Its three main activities are team workshops (EmpowerU), the National Exposition and the global World Cup.

**Our journey** (Timeline; same data as the Achievements page). Heading TH / EN: เส้นทางของเรา / Our journey. Show 2568 / 2025 events only:
1. มี.ค. 2568 / Mar 2025: มูลนิธิรากแก้วและ Enactus Global เข้าพบผู้บริหาร มช. เพื่อเตรียมทีมเข้าประกวดระดับประเทศ / Rakkaew Foundation and Enactus Global met CMU leadership to prepare a team for the national competition [S4]
2. มิ.ย. 2568 / Jun 2025: 3 awards at the National Exposition 2025 (see Achievements) [S5]
3. ก.ย. 2568 / Sep 2025: represented Thailand at the Enactus World Cup 2025, Bangkok [S7]

---

## Projects

### List page `/projects`
| | TH | EN |
|---|---|---|
| h1 | โครงการของเรา | Our projects |
| lead | โครงการที่ทีมทำร่วมกับชุมชน | Projects the team runs with communities |

### Project: CMU WhyWaste `/projects/whywaste` [S5]
Stored as a content collection entry `src/content/projects/whywaste.{th,en}.md`.

| Field | TH | EN |
|---|---|---|
| title | CMU WhyWaste | CMU WhyWaste |
| year | 2568 | 2025 |
| summary | เปลี่ยนใบไม้แห้งที่เป็นเชื้อไฟป่า ให้เป็นจานและชามรักษ์โลก สร้างรายได้ให้ชุมชน | Turning dry leaves that fuel forest fires into eco-friendly plates and bowls that earn income for the community |
| problem | ไฟป่าเป็นปัญหาใหญ่ของภาคเหนือทุกปี ใบไม้แห้งที่สะสมในป่าเป็นเชื้อเพลิงชั้นดี | Forest fires are a major problem in Northern Thailand every year, and dry leaves piling up in the forest are their fuel. |
| approach | เก็บใบไม้แห้งมาแปรรูปเป็นบรรจุภัณฑ์รักษ์โลก เช่น จานและชาม ตามแนวคิดเศรษฐกิจหมุนเวียน (Circular Economy) คือการนำของที่เหลือทิ้งกลับมาใช้ให้เกิดมูลค่า และโมเดลเศรษฐกิจ BCG | Collect dry leaves and turn them into eco-friendly packaging such as plates and bowls, following the circular economy idea (turning waste back into value) and Thailand's BCG model. |
| community | วิสาหกิจชุมชนสร้างป่า สร้างรายได้ บ้านซาง อำเภอแม่ริม จังหวัดเชียงใหม่ | "Sang Pa Sang Rai Dai" community enterprise, Ban Sang, Mae Rim District, Chiang Mai |
| sub-district | ⚠️ TEAM: sources disagree (ต.บ้านซาง vs ต.ขี้เหล็ก). Leave it out until confirmed. | |
| results | ⚠️ TEAM: leaves collected, plates made, community income. **Hide the block entirely** until there are real numbers with a source. | |
| awards | Link to the three awards above | |
| images | ⚠️ TEAM: real photos with consent | |

**Block headings on a project page** (`src/data/projects.ts`). Approved with the
field labels above, in the review of PR #10.
| Block | TH | EN |
|---|---|---|
| problem | ปัญหา | The problem |
| approach | วิธีการของเรา | Our approach |
| community | ชุมชนที่ร่วมงาน | The community |
| results | ผลลัพธ์ | Results |
| recognition | รางวัลและเวที | Recognition |
| photos | ภาพจากโครงการ | Photos |

"รางวัลและเวที" is the achievements lead's own wording, not "รางวัลที่ชนะ": one of
the three entries is a stage reached, not a prize won.

The facts row shows the place in short form, from the entry's
`community.area`: "อ.แม่ริม จ.เชียงใหม่" / "Mae Rim, Chiang Mai", approved in
the review of PR #10. It is the same place as `community.district` and
`community.province`, written the way a reader says it; the community row in
the story keeps the full name and the full place.

Schema must allow future projects: `title, slug, year, summary, problem, approach, community{name, subDistrict?, district?, province, area?}, results?: {value, label, source}[], images?: {src, alt}[], awards?: string[] (award ids), status: 'active' | 'completed' | 'planned'`.

---

## Achievements `/achievements`
| | TH | EN |
|---|---|---|
| h1 | ผลงานและรางวัล | Achievements |
| lead | รางวัลและเวทีที่ทีมได้รับเลือก ทุกรายการมีลิงก์ข่าวต้นทาง | Awards and stages the team has reached. Each one links to its original source. |

Awards collection entries (`src/content/awards/*.json`):
| id | date | event TH / EN | place | result TH / EN | short label TH / EN | grant | sources |
|---|---|---|---|---|---|---|---|
| expo-2025-platinum | 2025-06-07 (event 6–7 Jun) | Enactus Thailand National Exposition 2025 | สามย่านมิตรทาวน์ กรุงเทพฯ / Samyan Mitrtown, Bangkok | รางวัล Platinum ประเภทโครงการใหม่ (Early Stage League) ในงานที่มี 21 สถาบันเข้าร่วม / Platinum award, Early Stage League, at an event with 21 participating institutions | Platinum (Early Stage League) / Platinum (Early Stage League) | ทุน 10,000 บาท / 10,000 THB grant | S5 |
| expo-2025-north | 2025-06-07 | same as above | same as above | รางวัลโครงการดีเด่น ภาคเหนือ / Outstanding Project, Northern Region | โครงการดีเด่น ภาคเหนือ / Outstanding Project, North | — | S5, S6 |
| worldcup-2025 | 2025-09-27 (event 26–28 Sep) | Enactus World Cup 2025 | ศูนย์การประชุมแห่งชาติสิริกิติ์ กรุงเทพฯ / Queen Sirikit National Convention Center, Bangkok | ตัวแทนประเทศไทย รอบ Early Stage Pitches / Represented Thailand, Early Stage Pitches | ตัวแทนไทย Enactus World Cup 2025 / Thailand's team, Enactus World Cup 2025 | — | S7, S6 |

The short label is what a badge shows where there is no room for the whole sentence (the
featured project on the home page). It is the same claim in fewer words, and it is held to
the same rule: it may not imply a win unless a published source says so.

Below the list (small text, not an award): "10 ก.ย. 2568 อธิการบดีและผู้บริหาร มช. แสดงความยินดีกับทีม / On 10 Sep 2025, the CMU President and executives congratulated the team" [S6].

Result of the World Cup round: ⚠️ TEAM (not public). Do not imply that the team won.

---

## Join us `/join`
| | TH | EN |
|---|---|---|
| h1 | ร่วมทีม Enactus CMU | Join Enactus CMU |
| lead | ทีมเปิดรับนักศึกษา มช. ที่อยากลงมือทำโครงการจริงกับชุมชน | For CMU students who want to work on real projects with communities |

**Block headings.** This file named the four blocks in English only; the team
approved the Thai in the review of PR #14, so both are written down here.

| Block | TH | EN |
|---|---|---|
| What you'll do and learn | สิ่งที่จะได้ทำและได้เรียนรู้ | What you'll do and learn |
| Who can join | ใครสมัครได้ | Who can join |
| How to apply | วิธีสมัครร่วมทีม | How to apply |
| FAQ | คำถามที่พบบ่อย | Frequently asked questions |

**What you'll do and learn** (simple list, 4 items):
- TH: ลงพื้นที่ทำงานกับชุมชนจริง · วางแผนธุรกิจและทดลองขายสินค้า · ทำงานกับเพื่อนต่างคณะ · นำเสนอผลงานบนเวทีระดับประเทศและระดับโลก
- EN: Work with real communities · Plan a business and test-sell products · Work with students from other faculties · Present on national and international stages

**Who can join** ⚠️ TEAM: confirm. Draft: "นักศึกษา มช. ทุกคณะ ทุกชั้นปี / CMU students from any faculty and year".

**How to apply**
- If `site.recruitment.formUrl` is set: Button "สมัครร่วมทีม / Apply to join" (external).
- If it is not set: show "ติดตามประกาศรับสมัครได้ทางช่องทางของทีม / Follow our channels for the next recruitment round" followed by the social links (render only the ones that exist).
- If neither exists: show "สนใจร่วมทีม ติดต่อทีมเพื่อถามรอบรับสมัครได้ /
  Interested? Contact the team to ask about the next intake." and a button
  "ติดต่อทีม / Contact the team" linking to `/contact`. The line was approved
  in the review of PR #14: the button on its own did not say why the reader
  was being sent to the contact page. It shows in this state only.

**FAQ** (Accordion)
| Q TH / EN | A TH / EN |
|---|---|
| ต้องเรียนคณะบริหารธุรกิจไหม? / Do I need to study business? | ไม่จำเป็น สมาชิกและอาจารย์ที่ปรึกษามาจากหลายคณะ [S5] / No. Members and advisors come from many faculties. |
| ใช้เวลามากไหม? / How much time does it take? | ⚠️ TEAM. Hide this row until the team answers. |
| มีค่าใช้จ่ายไหม? / Does it cost anything? | ⚠️ TEAM. Hide this row until the team answers. |

---

## Contact `/contact`
| | TH | EN |
|---|---|---|
| h1 | ติดต่อเรา | Contact us |
| lead | ชุมชน นักศึกษา และองค์กรที่สนใจ ติดต่อทีมได้ทางช่องทางด้านล่าง | Communities, students and organisations can reach the team through the channels below. |

**Team channels** (from `src/data/site.ts`; render only the non-empty ones): Facebook, Instagram, LINE OA, email. ⚠️ TEAM: none are verified yet.
- Warning for whoever fills the data: the Facebook page "CMU Enactus" belongs to Central Methodist University (USA). Do not use it.

**Related organisations** (always shown):
- กองพัฒนานักศึกษา มหาวิทยาลัยเชียงใหม่ / CMU Student Development Division:
  link `https://sdd.oop.cmu.ac.th` · sddcmu@gmail.com · 053-943039 [S9] [S10]
  — looked up in the review of PR #14. The `https://sa.cmu.ac.th` this file
  gave before does not resolve at all; the division's own site is the one the
  university links from its page for the division.
  The university prints the number as "+66 5394 3039" [S9] and the division's
  own contact page prints the same number as "053-943039" [S10], which is the
  form shown on the site because it is the form a reader in Thailand dials.
  The division's site also shows 0-5394-3033 in a second block and in its
  footer; it is a different number with nothing saying which desk it reaches,
  so it is not used.
- มูลนิธิรากแก้ว (โครงการรากแก้ว – Enactus ระดับประเทศ) / Rakkaew Foundation (national programme): link `https://www.rakkaew.org/` · contact@rakkaew.org · 082-542-9462 [S8]

---

## Meta descriptions

One sentence or two per page, for a search result and a link preview. They are
written for that job rather than reused from the page's lead: a lead is written
to be read under the h1 and is usually too short to fill a result. Every one is
between 120 and 155 characters, which `tests/unit/i18n.test.ts` enforces —
shorter looks thin, longer gets cut off mid-sentence, and on a Thai page that
cut can land inside a word, because Thai writes no spaces between words.

They say only what the page itself says. The keys live in
`src/i18n/{th,en}.json` and the row for each page is in `src/data/routes.ts`.

| key | ไทย | English |
| --- | --- | --- |
| meta.home | Enactus CMU คือทีมนักศึกษาหลายคณะของมหาวิทยาลัยเชียงใหม่ ที่ทำงานร่วมกับชุมชนในภาคเหนือ เปลี่ยนปัญหาในพื้นที่ให้เป็นสินค้าและรายได้ที่ชุมชนดูแลต่อเองได้ | Enactus CMU is a student team at Chiang Mai University working with communities in the North to turn local problems into income they run themselves. |
| meta.about | ทำความรู้จักทีมนักศึกษาหลายคณะของมหาวิทยาลัยเชียงใหม่ ที่ทำโครงการร่วมกับชุมชนภายใต้เครือข่าย Enactus อ่านว่าทีมทำงานอย่างไรและทำงานร่วมกับใครบ้าง | Meet the multidisciplinary Chiang Mai University student team that runs community projects as part of the Enactus network, and see how the team works. |
| meta.projects | รวมโครงการที่ทีม Enactus CMU ทำร่วมกับชุมชน อ่านได้ว่าแต่ละโครงการแก้ปัญหาอะไร ทำงานร่วมกับใคร และชุมชนดูแลงานต่อเองอย่างไร | Every project Enactus CMU runs with communities: what problem each one works on, who the team works with, and how the community carries it on. |
| meta.achievements | รางวัลและเวทีที่ทีม Enactus CMU ได้รับเลือก เรียงตามปี ทุกรายการมีลิงก์ไปยังข่าวต้นทาง เพื่อให้ตรวจสอบที่มาของข้อมูลได้ด้วยตัวเอง | Awards and stages Enactus CMU has reached, by year. Every entry links to the news page it came from, so you can check the source for yourself. |
| meta.join | ทีม Enactus CMU รับนักศึกษามหาวิทยาลัยเชียงใหม่ที่อยากลงมือทำโครงการจริงกับชุมชน อ่านว่าจะได้ทำอะไร ใครสมัครได้ และต้องสมัครอย่างไร | For Chiang Mai University students who want to work on real community projects: what you would do, who can apply, and how to reach the team. |
| meta.contact | ช่องทางติดต่อทีม Enactus CMU สำหรับชุมชน นักศึกษา และองค์กรที่สนใจร่วมงาน พร้อมองค์กรที่สนับสนุนทีมและช่องทางติดต่อขององค์กรเหล่านั้น | How communities, students and organisations can reach Enactus CMU, with the organisations that support the team and how to contact them too. |

The project pages take their description from the project's own `summary` in
the content collection, and the 404 page from `404.body`: both are already
written, and neither page is one a search result should lead with.

---

## Sources
- [S1] Enactus — Who we are: https://enactus.org/who-we-are/
- [S2] Enactus — home: https://enactus.org/
- [S3] Rakkaew Foundation — Our project: https://www.rakkaew.org/our-project/
- [S4] Rakkaew Foundation — about/news: https://www.rakkaew.org/rakkaew_foundation/
- [S5] CMUBS news, 14 Jul 2025: https://www.cmubs.cmu.ac.th/blog/2025/07/14/14072025/
- [S6] CMU news, 10 Sep 2025: https://www.cmu.ac.th/th/60years/article/53086498-bbe9-4eaf-9186-b17b99d9e68d
- [S7] CMU news, 26 Sep 2025 (World Cup opening): https://www.cmu.ac.th/th/article/9b37ccea-8da0-429c-a6b8-4ee8c9eb92ff
- [S8] Rakkaew — National Exposition 2026 page (contact): https://www.rakkaew.org/enactus-thailand-national-exposition-2026/
- [S9] CMU — Student Development Division, contact: https://www.cmu.ac.th/th/Organization/student_development_division/contact
- [S10] CMU Student Development Division — contact: https://sdd.oop.cmu.ac.th/contact
