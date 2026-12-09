# MateMagik: Matematik KSSR Tahun 1–6

A school-friendly maths learning app for Malaysian primary pupils (Tahun 1–6). It runs in any browser and can be installed as an app on phones, tablets and computers. **Bilingual:** tap **BM / EN** at the top to switch everything (notes, questions, answer schemes, games, printouts) between Bahasa Melayu and English (for DLP classes).

## What's inside

| Feature | Details |
|---|---|
| 📖 **Nota / Notes** | Notes for every unit in BM and English: explanations, several worked examples, tips, *Ingat!* boxes, **common mistakes**, **"Cuba sendiri / Try it yourself"** questions with hidden answers, a **BM ↔ English glossary** of key terms, and diagrams (clocks, fractions, 3D shapes, coordinates, charts). |
| ✏️ **Latihan Objektif** | 10 random multiple-choice questions per unit, checked instantly, each with a **skema jawapan** showing step-by-step working. A new random set is made every time a pupil opens the practice. |
| ✍️ **Latihan Subjektif** | The pupil types the answer (numbers, money, fractions such as `1 1/2`, time such as `3:45 petang`, ratios, coordinates, words). The app accepts sensible variations (with or without RM or units, `7 baki 1` / `7 r 1`, `3.45` for `3:45`), rejects wrong units (cm vs cm²), and requires fractions in simplest form. The answer scheme shows **K1 (method) / N1 (answer) marks**. |
| 🧠 **KBAT** | Multi-step higher-order questions for every year: mystery numbers, patterns, money, time planning, ratio, area and cost, data reasoning. There is a "Cabaran KBAT" unit for each Tahun, and KBAT questions are mixed into tests (about 20%). |
| 📝 **Ujian Rawak** | Random tests of 10–40 questions: **Objective**, **Subjective**, or **Mixed** (Bahagian A objective + Bahagian B subjective, like a real exam). Optional timer, marks, grade (A–E), score per topic and full review. Every test has a **kod set** (e.g. `4-20-K-7QX2P`, or `5-20-KC-AB3CD` for a mixed paper). Entering the code gives exactly the same paper, in either language, so a teacher can give a whole class one set. |
| 🎮 **20 Permainan** | Pecah Belon · Padan Kad · Betul atau Salah · Taip Pantas · Lumba Kereta · Bina Menara · Sasaran Nombor · Susun Nombor · Jam Ajaib (set the clock) · Kedai Runcit (pay the exact amount) · Pecahan Pizza · Pola Misteri · Mana Lebih Besar? · Labirin Gandaan · Teka Nombor · Bingo Matematik · Tangkap Buah · Harta Karun (coordinates) · Detektif Bentuk · Bom Masa. All games have sound effects and cheerful background music (can be switched off), adjust to the chosen Tahun, every mistake shows a short explanation so pupils learn *why*, and high scores are kept for each Tahun. |
| 🖨️ **Cetak / PDF** | Worksheets and exam papers (objective, subjective or mixed with Bahagian A/B, working boxes and answer lines), a KBAT set, a full *Buku Nota* for each Tahun and a progress report, in BM or English. Each paper has a **Skema Jawapan** page: a quick answer grid plus the full *aliran kaedah* with K1/N1 marks. To download, choose **"Save as PDF"** in the print window. |
| 📈 **Laporan Ibu Bapa** | Accuracy, test score trend, how well each topic is mastered, suggested topics to revise, badges and test history (any test can be reopened and reviewed). |
| 👤 **Accounts** | Email sign-up/log-in (cloud, several children per account) or Guest (this device only); Tahun detected from date of birth. |
| 🐾 **Animal Sticker Album** | 44 funny maths animals (including Harimau Malaya, Orang Utan, Kancil and Kenyalang) in 4 rarities, each with its own sound. Won by passing practice (80%+) or tests (70%+), game records, and a daily gift. |

## 1. Try it right away (no setup)

Open `index.html` in Chrome or Edge. Everything works offline, and progress is saved on that device.

> Installing as an app and the offline cache only work when the site is served over **https** (see step 2).

## 2. Put it online for free (so parents can open a link)

Use any one of these:

* **Netlify Drop** (easiest): go to <https://app.netlify.com/drop> and drag this whole folder onto the page. You get a link like `https://matemagik-xxxx.netlify.app`.
* **GitHub Pages**: upload the folder to a repository, then turn it on under Settings → Pages.
* **Firebase Hosting**: `npm i -g firebase-tools`, then `firebase init hosting`, then `firebase deploy`.

## 3. Install as an app

* **Android (Chrome):** open the link, then ⋮ menu → *Install app* (or the "⬇ Pasang app" button in the app).
* **iPhone/iPad (Safari):** tap Share → *Add to Home Screen*.
* **Windows/Mac (Chrome/Edge):** click the install icon in the address bar.
* **Google Play Store (optional):** paste your https link into <https://www.pwabuilder.com> to build an Android package.

## 4. Accounts: email sign-up / log-in, or Guest

- **Sign up / Log in (email + password):** progress is stored in a free Firebase database and follows the account to the Android app, the website, other tabs and phones. One parent account can hold **several children**.
- **Guest (name + date of birth):** progress stays on that device only. A guest can sign up later from the Profile page, and their progress moves into the account.
- The Tahun is detected from the date of birth (Tahun 1 = the year the child turns 7), and can be changed.
- Firebase's Spark plan is free and comfortably covers a school. The app batches its saves to stay well inside the free limits.

Step-by-step setup (Bahasa Melayu): **PANDUAN-DATABASE.md**. Until Firebase is set up, only Guest mode is shown.

## 5. Customising the syllabus

* `js/curriculum.js` holds the units for each Tahun, their notes, and which question types each unit uses (with weights). Units follow the chapter structure of the **KSSR Semakan 2017** textbooks. Please check them against your school's DSKP/RPT and adjust if needed.
* `js/engine.js` contains the question generators. Every generator returns the question, 4 choices, the answer and the `steps` (answer scheme).
* `js/games.js` and `js/games2.js` contain the 20 games.

## Files

```
index.html          app page
config.js           settings (school name, Firebase)
manifest.json, sw.js  installable app + offline cache
css/style.css       design (screen + print)
js/i18n.js          language switch (BM / English)
js/engine.js        random question generators + answer schemes (BM + EN)
js/curriculum.js    Tahun 1–6 units + bilingual notes
js/visuals.js       SVG diagrams (clock, fractions, shapes, charts…)
js/games.js         games 1–3 + shared helpers
js/games2.js        games 4–20
js/app.js           app logic (profiles, practice, tests, print, report)
js/sync.js          optional Firebase accounts + cloud progress
js/sound.js         sound effects, animal voices + game music (Web Audio, offline)
js/stickers.js      animal sticker collection
icons/              app icons
```
