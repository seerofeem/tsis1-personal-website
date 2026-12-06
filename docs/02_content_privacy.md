# T2. Content, Privacy and Ethical Review

## 2.1 Content inventory
Every content item exists in all three languages (EN / RU / KK) in `site/i18n/{en,ru,kk}.json`. Source of facts: the author's own CV and profile. All texts were written in English with AI assistance, translated with AI assistance, and proofread by the author (Kazakh native, Russian C2).

| Section / page | Content items | EN | RU | KK | Source of facts |
|---|---|---|---|---|---|
| Home | Name, role, short intro, photo, language selector | ✔ | ✔ | ✔ | Author |
| Education | KBTU, SITE, program Computer Engineering & Software, 2024–2028; Nazarbayev Intellectual School (graduated 2024) | ✔ | ✔ | ✔ | Author's CV |
| Education | Completed subjects with descriptions (8) | ✔ | ✔ | ✔ | KBTU coursework done by the author |
| Projects | AID lead-generation agent, KBTU grades bots, SteamDB clone, University Management System, Cloud AI video surveillance, hackathon solution | ✔ | ✔ | ✔ | Author's CV, own repositories |
| Experience | Freelance Python developer, IRONMACE UE5 contract, English tutor | ✔ | ✔ | ✔ | Author's CV |
| About | Hobbies (gym, competitive multiplayer games, exploring AI), extracurriculars, achievements, future plans | ✔ | ✔ | ✔ | Author |
| Contact | Email, LinkedIn, GitHub, privacy statement | ✔ | ✔ | ✔ | Author |
| Global | Navigation labels, buttons, skip link, footer, page titles, meta descriptions, 404 text | ✔ | ✔ | ✔ | — |

## 2.2 Asset inventory (source and owner)
| Asset | Source | Owner | Licence / permission |
|---|---|---|---|
| Portrait photo `img/arsen.jpg` | Author's personal photo | Arsen Bekeshov | Own work; only the author appears |
| Icons (menu, external link) | Hand-written inline SVG | Arsen Bekeshov | Own work |
| Fonts | System font stack (no download) | OS vendors | No external font loaded |
| Logos of KBTU, NIS, Huawei, IRONMACE | **Not used** | Third parties | Avoided to prevent trademark/copyright issues; names in text only |
| Certificates (IELTS, Huawei) | **Not published as images** | Issuers / author | Only mentioned in text; documents are not uploaded |
| CSS / JS code | Written with AI assistance (Claude Code) and reviewed by the author | Arsen Bekeshov | MIT (see LICENSE) |

No information or photograph about any other person is published, so no third-party permission is needed. The KBTU grades-bot project is described without naming teachers or students.

## 2.3 Personal data classification
| Detail | Class | Reason |
|---|---|---|
| Full name | Public | Identity of the site owner |
| City (Almaty, Kazakhstan) | Public | Coarse location, useful for employers |
| Portrait photo | Public | Own photo, own consent |
| University, program, years; previous school | Public | Required by the assignment |
| Completed subjects (names and descriptions) | Public | Required by the assignment |
| Projects, work experience, skills | Public | Professional information already on CV / LinkedIn |
| Email `arsbekeshov@gmail.com` | Public | Contact channel; spam risk accepted (see 2.5) |
| LinkedIn and GitHub URLs | Public | Professional links |
| Telegram username `@seerofeem` | Public | Contact channel chosen by the author; the phone number linked to the account stays hidden |
| IELTS overall score 7.0, Huawei certificate | Public | Language test result and course, not university grades |
| Hobbies (gym, competitive multiplayer games, AI) | Public | Author's choice |
| Phone number | **Omitted** | Forbidden by brief; spam/fraud risk |
| Date of birth, ID / IIN, student ID | **Omitted** | Private identifiers |
| Home address | **Omitted** | Forbidden by brief |
| GPA and course grades | **Omitted** | Forbidden by brief |
| Certificate scans, diplomas, passport | **Omitted** | Documents forbidden by brief |
| Client names of freelance work, revenue | **Omitted** | Client confidentiality |
| Private photos | **Omitted** | No authenticated area exists, so nothing private is uploaded |

## 2.4 Privacy and ethical risk assessment
| Risk | Description | Mitigation |
|---|---|---|
| Oversharing | Personal sites invite too much detail (birthday, phone, exact address), which enables fraud and doxxing. | Classification table above; the repository was searched for phone and birth date before release; no analytics or trackers collect visitor data. |
| Copyright | Logos, stock photos or fonts could be used without a licence. | Only own photo and own SVG icons; system fonts; no third-party logos; all reused code is identified in README. |
| False claims | AI writing tools tend to inflate achievements (invented numbers, awards, job titles). | Every claim was checked against the author's CV; numbers that were not measured (e.g. time saved) are not stated; the hackathon is described as participation, not a win. |
| Bias in generated text | Generated text can use stereotyped or overly promotional language, and machine translation into Kazakh can be inaccurate or culturally off. | Neutral factual tone; the author reviewed all three languages personally; untranslated strings are treated as defects. |
| Account security | Compromise of GitHub, InfinityFree or email accounts would allow site defacement. | Unique passwords and 2FA on GitHub and email; hosting/FTP passwords are never committed or submitted; the repository contains no secrets (checked before each push). |
| Visitor privacy | Visitors might be tracked by third-party scripts. | No analytics or external scripts and no cookies of our own. Only `localStorage` stores the chosen language, on the visitor's device. The host's technical anti-bot cookie `__test` (6 h) is disclosed in the privacy statement (found during the agentic review, R-2). |

## 2.5 Contact method
The Contact page offers a `mailto:` link to a dedicated public email, plus LinkedIn and GitHub. No phone number or form is used, so the site does not collect or store any visitor data. The email address is shown as a link (not an image), for accessibility. Spam risk is accepted and handled by the mail provider's spam filter.

**Privacy statement shown on the site:** "This site does not use analytics or tracking and sets no cookies of its own. The free host (InfinityFree) adds one technical security cookie, __test, to block bots; it expires after 6 hours. Your language choice is saved only in your own browser. Personal details such as my phone number, address and grades are intentionally not published."
