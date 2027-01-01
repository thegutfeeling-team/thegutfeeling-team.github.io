<p align="center">
  <img src="https://raw.githubusercontent.com/thegutfeeling-team/.github/main/profile/banner-web.svg" width="100%" alt="The GutFeeling website: the full app, right in your browser.">
</p>

<p align="center">
  <a href="https://thegutfeeling-team.github.io"><img src="https://img.shields.io/badge/Open_the_website-3DDC84?style=for-the-badge&logoColor=0A0A0A" alt="Open the website"></a>
  <a href="https://github.com/thegutfeeling-team/thegutfeeling-app/releases/latest"><img src="https://img.shields.io/badge/Download_for_Android-0A0A0A?style=for-the-badge&logo=android&logoColor=3DDC84" alt="Download for Android"></a>
  <img src="https://img.shields.io/badge/JavaScript-0A0A0A?style=for-the-badge&logo=javascript&logoColor=3DDC84" alt="JavaScript">
  <img src="https://img.shields.io/badge/GitHub_Pages-0A0A0A?style=for-the-badge&logo=github&logoColor=3DDC84" alt="GitHub Pages">
</p>

<p align="center">
  <b>The GutFeeling app, right in your browser. Same survey, same scores, same research.</b><br>
  Live at <a href="https://thegutfeeling-team.github.io">thegutfeeling-team.github.io</a>
</p>

> [!NOTE]
> The GutFeeling is for learning, not a medical diagnosis. Talk to a doctor about any symptoms that worry you.

<img src="https://raw.githubusercontent.com/thegutfeeling-team/.github/main/profile/divider.svg" width="100%" alt="">

## What's on it

| | |
|---|---|
| **Gut health score**<br>The 37-question survey built on the GDST-25, scored 0 to 89, with what's helping and what to work on. | **Check any food**<br>Type a food or meal, or look up a barcode. Get a verdict, an Additive Decoder and a Smart Swap. |
| **Gut-brain axis, explained**<br>Compound cards with evidence labels, your habits, and an animated "how food reaches your brain" walk-through. | **My gut this week**<br>Food log, plant variety, ultra-processed days, the DI-GM checklist and an estimated score. |
| **Made for students**<br>Student Mode, a caffeine tracker and a 1-minute breathing break. | **Make it yours**<br>5 themes in light and dark, and 5 languages. Plus a Doctor/Parent report you can download. |

<img src="https://raw.githubusercontent.com/thegutfeeling-team/.github/main/profile/divider.svg" width="100%" alt="">

## Screenshots

<p align="center">
  <img src="https://raw.githubusercontent.com/thegutfeeling-team/.github/main/profile/web-showcase-1.png" width="100%" alt="The GutFeeling website on a laptop showing Home with the gut health score in light mode, and on an iPad showing the food-to-brain animation in dark mode.">
  <img src="https://raw.githubusercontent.com/thegutfeeling-team/.github/main/profile/web-showcase-2.png" width="100%" alt="The GutFeeling website on a laptop checking salmon, brown rice and broccoli, and on an iPad showing My gut this week.">
</p>

<img src="https://raw.githubusercontent.com/thegutfeeling-team/.github/main/profile/divider.svg" width="100%" alt="">

## Same brain as the app

The website uses **the exact same data files** as the Android app: the survey, foods, gut-brain research, additives, swaps, sources and translations. It also uses the same scoring rules, so a person gets the same score and food verdicts on either one.

| | Website | Android app |
|---|:---:|:---:|
| Survey and score | ✓ | ✓ |
| Type a food, barcode lookup | ✓ | ✓ |
| Meal photo and label reading | | ✓ |
| Gut-Brain, My Gut, Student Mode, caffeine | ✓ | ✓ |
| Research library (live feed) | ✓ | ✓ |
| PDF report | ✓ | ✓ |
| Anonymous research sharing | | ✓ |
| Themes and 5 languages | ✓ | ✓ |

## Privacy

- Accounts and data are saved **only in your own browser**. Nothing you enter is sent to us.
- Passwords are stored as salted PBKDF2 hashes, never as plain text.
- Barcode lookups send only the barcode number to Open Food Facts.
- Under-18 mode works the same as in the app.

<img src="https://raw.githubusercontent.com/thegutfeeling-team/.github/main/profile/divider.svg" width="100%" alt="">

## Files

| File | What it does |
|---|---|
| `index.html` | The page and its styles, including all 10 theme looks |
| `app.js` | Everything the site does: accounts, survey scoring, food checks, screens |
| `survey.json`, `foods.json`, `gutbrain.json`, `additives.json`, `swaps.json`, `sources.json`, `terms.json`, `cohort_scores.json` | The same data files as the app |
| `es.json`, `fr.json`, `zh.json`, `hi.json` | Translations |

## Updating the site

1. Click **Add file → Upload files**, drag in the new files, and click **Commit changes**. They replace the old ones.
2. Wait 1 to 2 minutes, then refresh the site with **Cmd + Shift + R**.

> [!TIP]
> When the app's data files change (for example, new foods in `foods.json`), upload the same file here too so the app and website stay identical.

<p align="center"><sub>Part of <a href="https://github.com/thegutfeeling-team">The GutFeeling</a> · Know your gut. Feed your brain.</sub></p>
