# Planets

**Free, browser-based Vedic astrology.** Calculate a Kundli, compare divisional charts and explore the Panchang for a place and date. Planets runs on GitHub Pages with no sign-in, subscription or installation.

[Open Planets](https://rahul2999.github.io/planets/) · [Roadmap](docs/feature-roadmap.md) · [Calculation methods](docs/design.md) · [Changelog](CHANGELOG.md)

## Get started

1. Add a name if you like. Enter the birth date, local time and birthplace. Select the city with the correct region and time zone, or enter coordinates manually.
2. Choose **Calculate chart**. Start with D1 (Rashi) and scroll to D9 (Navamsha). Select a planet to follow it across charts.
3. Choose **Save** to keep the chart in this browser or **Export JSON** to keep a portable copy.

**Edit a chart.** Choose **Edit** above the chart to change birth details without leaving your reading. **Save** adds a new record to this browser. **Save changes** updates the same saved record. **Apply without saving** lets you try another time or place while keeping the original in your library. **Cancel** discards the draft. In a private session, saves stay in memory until you leave or reload.

Choose **Sky snapshot** or **Chart for now** for the current sky. Opening Charts without a working record does the same. The snapshot uses your Panchang city, or an already permitted device location when enabled. London is the fallback. **Refresh sky** takes a new snapshot. Saving freezes that instant. Your birthplace stays separate. The **Chart guide** explains the terminology and controls inside the app.

**Compare two charts.** On Home, choose **First chart** and **Second chart**. Choose from Public charts, search the saved library or enter either birth without saving it. Choose **Compare charts** to see both diagrams and the analysis. Switch both diagrams between D1 and D9, or tap one to enlarge it. The first chart supplies the calculation settings. Matching always uses the D1 Moon positions. Choose **Use open chart** on Home to include your current reading. The pair opens in **Charts**. **Change pair** returns to Home and **Back to single chart** returns to your previous reading and tab.

**Historical dates.** Open **Home → Optional details → Julian and historical dates**, or find **Historical chart** in Tools. Explore Gregorian and Julian dates from 5400 BCE to 5400 CE. The historical chart is temporary. Distant positions are estimates, and you choose the time convention yourself.

**Traditional planetary positions.** In **Explore → Ephemeris → Surya Siddhanta · Makaranda**, switch between **Epicycles** and **Tables**. Open **Check the corrections** to inspect each step and see [two published Mars examples](docs/models.md#choosing-a-correction). Open **Compare printed Panchangas** for examples from Darbhanga and Patna. Under **Editions**, compare [Aaditya cover dates and regional observations](docs/models.md#regional-evidence). City references and printed evidence are labelled separately. Choose **End time** or **Position** to [check a printed entry](docs/models.md#check-a-printed-entry) locally and export the comparison as JSON.

## What you can explore

| View | Features |
| --- | --- |
| Charts | Twenty-three divisional charts, selectable first house or Rashi, six display styles, linked planet selection and saved layouts |
| Summary | Birth chart highlights, all twelve houses, current periods, transits, Yogas and direct links to details |
| Predictions | Standout placements in D1, D9 comparisons and [Vimshottari outlooks](docs/advanced-tools.md#dasha-outlooks) with opportunities, challenges and examples |
| Positions | Bhava Chalit, named profiles, sidereal and tropical coordinates, motion, Nakshatras, Padas, sign rulers and a sortable planet table |
| Timing | [Saturn, Jupiter and nodal returns](docs/models.md) by year and age, nodal reversals, major periods and a live transit chart with year, month, week, day, hour and ten-minute controls. Six levels of Vimshottari Dasha, transits up to 366 days, Saturn phases, natal contacts, stations, Moon phases and upcoming global eclipses |
| Panchang | Daily elements and transitions, rise and set times, lunar observances, Hora, Choghadiya and a 1–90 day Muhurta finder with activity presets, Tara Bala and Chandra Bala |
| Analysis | Planetary and sign aspects, Chara Karakas, Arudha Padas with alternate rulers, Navatara, Shadbala with six components, Bhava Bala, Yogas, Doshas and Ashtakavarga reductions |
| Profile | House rulers, aspects, occupants, D9 placements and the chain of sign rulers |
| Charts · pair | House overlays, cross-chart aspects, shared Yogas, D1 and D9 placements, seventh houses, Tara Bala, Ashtakoota out of 36, ten Tamil Poruthams, a matching report and overlapping Mahadashas |
| Reports | Preview a one-page chart, a detailed Kundli, divisions, Dashas, transits, Panchang or matching. Choose sections, paper size and orientation. |
| Explore | [Advanced tools](docs/advanced-tools.md) for custom divisions, KP, return charts, ephemerides, Dasha entry charts, planetary visits, event intervals, Gochar calendars and strength comparisons |
| Saved | Organize with favourites, folders, tags and dated notes. Start a private session. Filter by Moon sign and Nakshatra. Back up selected charts or the full library. |

Tap a style above the diagram to switch views. On narrow screens, swipe the row to see any remaining choices. **Start with Summary** for Lagna, Moon, D9, aspects, combinations, strength, current periods and the twelve houses. Select a row to jump to the details. **Tools** searches all sections from anywhere in a calculated chart. Try **Ṣaḍbala**, **नक्षत्र** or **गोचर**. Tap a star beside a section, study or period system to pin it below the chart tabs. You can pin up to six tools. To remove one, open **Tools** and tap its ×. Pins apply across charts in this browser. Private sessions keep a separate temporary list. On phones, two rows put every chart section within one tap at the default text size. Tap the buttons at the top of Analysis, Positions and Timing to jump straight to a section. In Explore, tap a study, Dasha system or chart view directly. Use the side arrows or swipe when the options extend beyond the screen. On a keyboard, use the arrow keys, Home or End to move between buttons and Enter or Space to choose one. The eye toggles personal details. **More chart actions** contains Print and New chart.

**Guided readings.** In **Summary**, compare Rahu, Ketu, Atmakaraka and cancellation rules across D1 and D9. Expand any statement to see its placements. In **Explore → References**, search Karakas, the Nara Chakra, finger associations, deities or divisional rulers. **Explore → Practice notes** offers optional cultural readings with sources.

**Nakshatras.** Each chart shows the Lagna and Moon stars above the diagram. Tap them to see the 27-star map with occupants, Padas, lords, aspects and Latta. The planet list gives the Nakshatra of each divisional longitude. The selected planet also shows its D1 placement when it differs.

**Birth Time Explorer.** Open it above an unknown or ranged reading, or under **Positions** for a recorded time. Move the two sliders to compare hypothetical charts or tap a change to inspect both sides. Check major and minor periods on a dated note. The recorded birth time stays unchanged.

**See how periods fit together.** Choose **Timing → Vimshottari**. Six buttons show the rulers active at the selected time, their progress and end dates. Tap any level to see its subdivisions at full width. Go back through the named parent periods or choose **All periods**. The line on the bars marks the selected instant. **Explore → Dashas** and **Rasi Dashas** show exact start and end times for an event.

**Read the scores in context.** In **Analysis → Navatara**, read the example beside a planet to see how its Tara might show up. Choose a planet under **Shadbala** for a strength example, or tap a planet score under **Ashtakavarga** to compare individual and sign support. In **Predictions → Dashas**, each lord’s card combines its birth placement with its transit sign on the selected date. Shadbala describes capacity. A strong lord can express a challenge as readily as an opportunity. Transit points may change within the same Dasha. These examples leave the overall period label unchanged.

**Follow a life area.** In **Predictions → Life areas**, choose one of twelve topics. See which planets rule, occupy or aspect its house. The current reading and up to three future links use the date selected under **Dashas**. Open a row to see its evidence or jump from **Next change** to the upcoming house.

**Explore a Dasha.** Open **Predictions → Dashas** for the current Mahadasha and Antardasha. Choose a date, switch lords or use **Previous** and **Next** to step through periods. Compare subperiods below the reading. You can also expand a major period or subperiod in **Timing** and open its reading directly. Labels summarise traditional factors and cannot establish what will happen.

**Read from any house.** Tap an empty part of a house or its sign, or pick the original house number and Rashi in the chart selector. The diagram, planet table and aspect houses update together. **Asc** stays on the division’s original rising sign. **H1** marks the selected first house. The caption gives the ascendant’s house number from that reference. Reset restores the original reference. Each division keeps its choice as you switch tools in the open chart. Saved birth data, other divisions, calculations and reports keep their original reference.

### Appearance

Each On/Off setting has its own pair of radio buttons. Tap a choice or use the arrow keys to change it. You can turn on several reading panels, report sections or charts for export at once.

Open the palette icon in the header. Use the size buttons or adjust the slider from **50% to 125%** in steps of five percentage points. The sample rows preview the result before you tap **Apply**. Closing the panel discards pending changes. Use the **100%** preset to restore the default size while keeping your other preferences.

- **Outer planets** shows Uranus, Neptune and Pluto by default. Tap a planet to follow it across the chart stack and see its house, degree, Nakshatra and Pada. Turn it off here or in **Positions** for the nine-graha view. The same choice applies to quick transits, comparisons, position exports and report diagrams. The three names stay in English across chart languages.
- Choose a system, serif or monospaced table font. Set row spacing to Compact, Standard or Roomy and optionally shade alternate rows. These table settings apply on screen.
- Choose **System** to follow your device theme. **Light** and **Dark** stay selected across visits. The sun and moon shortcut also saves your choice. You can customize each theme’s colors separately.
- Choose chart labels and set an optional print heading. **Reset all** restores the original appearance, including colors, language and print heading, after you apply it.

The chart stack supports English, Sanskrit in Latin script, Hindi, Marathi, Bengali, Gujarati, Odia, Tamil, Telugu, Kannada and Malayalam. Controls and interpretations remain in English. Device fonts determine script support. Shared Sanskrit chart terms use regional scripts.

Appearance settings stay in the current browser or private session and are excluded from chart exports. A saved heading appears when printing charts or reports. Check the print preview before sharing, or select **Hide details** to omit it.

In **Charts → Edit layout → Pinned overview**, turn on the items you want in display order. Choose **Apply changes**, open the layout menu above the charts and **Save copy** under a name. **Print pins** prints only the selected sections with the current date and time zone. The overview uses the chart location for today’s timings. Shortcuts follow the charts in the layout.

Use **Add chart** to extend the stack and **Edit layout** to reorder it. Under **Reading panels**, add positions, birth Panchang, Dashas, transits or strengths below your charts. Download charts as SVG or PNG, positions as CSV and Dasha periods as ICS, or print the current view.

Choose **Deva-datta** in chart settings for the Giri offset. The older approximation stays available. Under **Explore → Special points**, switch the way Vyatipata is calculated.

### Understanding a Yoga

Select **Yogas** on a chart, or go to **Analysis → Yogas and Doshas**. Choose a division to show its matches, the matches it shares with D1 or those found in only one chart. Open a planet row for the houses, signs and Nakshatras behind a match. Search by name, theme or source. Try **Mahabhagya**, **leadership** or **Phaladipika 6.35**. Unmatched rules have their own section.

Use **Yoga index** to browse [184 numbered definitions](docs/yoga-index.md), or type a number such as **Y39** to see the Kurma rule. The [rule library](docs/yoga-rules.md) includes named Yogas, house exchanges and exact conjunctions. Each entry explains the condition, a potential benefit or constructive response, and a possible challenge. In **Compare**, switching D1 and D9 also updates the list of shared Yogas.

In **Reports**, choose **Yogas and Doshas** for a printable copy of the matches, or add this section to a custom report. The readings are traditional interpretations and prompts for reflection. They cannot predict personal outcomes.

### Plan a day

Open **View Panchang** on Home or **Panchang** in a birth chart. **Daily timeline** aligns local periods from sunrise to sunrise. See how much of the current Hora and Kala is left. Filter by Hora or add Kala Chakra, Pancha Pakshi, Bhuta or Dina Vela. **Tithi and planet dates** explains the selected Tithi and finds dates by weekday or star ruler. To narrow a Muhurta search, use the optional **Gowri** and **Panchaka Rahita** filters.

In **Lunar calendar**, tap a day or transition to update Panchang. Use **Add to year** across months and print before leaving the view. **Saved → Vedic birthdays** opens exact Tithi and Nakshatra return charts and exports dates to an ICS file. This panel requires a saved chart with one birth time and visible details.

### Study a chart in context

- In **Explore → Nakshatras**, follow a planet through its birth and divisional stars, browse all 108 Padas or compare historical boundaries. Open **Panchang → Tara Bala from each planet** for daily counts.
- In **Explore → Strengths → Dignity matrix**, tap a cell for its sign, Amsa ruler and available strength details. In **Divisions → Tulya overlays**, switch which chart supplies the reference Lagna.
- Open **Special degrees** for Mrityu Bhaga distances or **Special points** for Badhaka, Fortuna and Punya Saham. Check traditional Prashna conditions there or use **KP & Prasna** for a numbered question. The questioner’s birth star is optional.

### Periods and event notes

In **Analysis**, choose **Shadbala** to compare each planet’s strength with its own minimum. Tap a planet for the six components in Virupas. The full table and CSV include all seven planets. **Navatara** counts 27 Nakshatras from the Moon and shows the planets and Lagna beside their stars, with Pada numbers. **Ashtakavarga** starts at the rising sign. Switch to **Sign** for Aries first. Compare each sign total (SAV) with the average, then tap a planet score (BAV) to see which of the seven planets and Lagna contributed. Occupants are shown separately from contributors.

In **Timing → Returns**, each row shows the latest sign entry alongside the exact return or reversal. Tap the row to see the sky at the crossing. **Major periods** pairs each start with its end on the same clock.

In **Transits**, open **Period changes** to inspect a junction or **Ashtakavarga** to compare a transit from three starting points. In **Explore → Events**, choose a yearly solar return and the event interval for Mudda Dasha.

Use **Transits → Private timeline notes** to record or edit an event. Select its date to see the natal periods and event chart. Without a time, the chart uses approximate local noon. A JPEG can supply the camera time. Confirm the zone and check the offset before saving. The image stays on the device and is discarded after reading. Save the chart or export JSON to keep notes.

### Compare two charts and search placements

In **Charts → Overlay**, select a division for each person. Choose **A Lagna** or **B Lagna** to count the houses. Tap a sign to see full planet names, positions, Nakshatras and Padas. **Side by side** returns to the two diagrams.

In **Research → Public charts**, search by name, occupation, birthplace or year. Open **Life dates and sources** to check the evidence. Review status and birth grade are separate. New records wait for review before calculation. Choose **Analyse with ChatGPT** to download the full public files or **Export matches** for a filtered placement study. See the [data guide](docs/research-roadmap.md#public-charts-today) for grading and limitations.

In **Research → My charts**, choose the seven- or eight-body Karaka scheme. Every filter applies to the same planet. Try **Practice**, select Moon and Swati in D1, then switch to D9 and Revati to follow Practice A. Use **Add to pair** on two results and **Review pair** to check both choices on Home, then choose **Compare charts** to open the overlay. The three fictional examples stay separate from saved records.

## Privacy and portability

Open **Quick transits** on Home for a live chart at the daily city. Tap a sign or an empty part of a house to make it H1, or use the arrows above the diagram. Tap a planet to see its details. **Asc** stays on the rising sign as you step through time. **Transit Lagna** returns H1 to that moving sign. **Now** resets the clock. In a birth chart, **Transits** uses your device’s local time by default. If the time zones differ, switch between **Local time** and **Birthplace time** to see the same instant on either clock. The finder, return timeline, period dates and new dated notes follow that choice. Transit houses still use the birthplace coordinates. **Transits** also lets you follow the birth reference. Your choice of H1 survives a chart refresh and leaves the birth comparison table unchanged.

In **Transits**, use **Transit finder** to search for Pada changes, sensitive points, planetary conditions, exchanges, Yogas and Yogatara contacts. Select **Month** for daily Gochar scores, eclipse times and Dasha changes. Tap an event to inspect its chart. **Back to search date** restores the selected day and filters.

Open **Calendar reminders** beneath the transit chart to collect events, returns, Hora intervals and custom dates. Download the list before leaving Transits or refreshing. Import the ICS file in your calendar app and check that it accepts the optional alerts.

**Clear** resets the birth form. Use the trash button for a single saved chart or **Clear saved charts** to review the option to delete all.

Calculations and city searches run locally. The browser loads static files from the host, including a city index on demand. Planets uses no remote calculation service or analytics. Location access is optional. The daily city and birthplace are separate. Use **More places by country** to load a larger local index for one country (up to 11 MB). A country file contains populated places and, in the US, some named sites. Confirm the location and zone before using it. The host can see which country file was requested. Search text stays in the browser.

Open **Explore → Detailed report** or **Reports → Detailed Kundli** to read the chart in the browser. Start with the overview or tap a section such as **Houses**, **Special points** or **Sahams**. Search by name, star, sign or house number such as **H2**. **All** restores the full reading. The single-section reports are available under **Report type**.

**Print or save PDF** is optional. It includes every row in every selected section, even when a search or section button narrows the screen. Use **Choose report sections and charts** to control the PDF. **Options** contains the paper size, orientation, chart style and personal fields. **Reports** leaves names, birth details and notes out of the preview by default. Check the preview for identifying dates or placements before printing or saving a PDF. Change automatic location use in the daily Panchang location picker.

**Refreshing Charts** restores the active chart, reading tab, comparison and chart selections when tab storage is available. Unsaved births stay separate from Saved. Reloading a live sky snapshot updates the time. Private sessions clear on reload. Open dialogs, unfinished forms and some tool filters reset. Print previews require you to opt back in to identifying fields.

Saved charts live in IndexedDB. Clearing site data can remove them. **JSON is the restore format.** Single-chart exports include names and notes in plain text. Library backups can omit names, notes, events, tags and folders. Named layouts are opt-in.

To protect a library file, open **Saved → Back up charts**, turn on **Encrypt backup** and enter a unique passphrase of at least 12 characters twice. Store it separately. Planets cannot recover a lost passphrase. Choose **Import JSON**, enter the passphrase, select **Unlock and preview**, then confirm which records to save. The 16 MB file limit includes encryption overhead.

Encryption applies only to that download. The private session under Saved uses memory until reload or exit. Downloads remain on disk. Hide details masks chart labels in the library and reading views. Use a private screen when entering data or opening detailed calculations. You can redact the optional fields, but birth times and locations remain sensitive. See [security and privacy](SECURITY.md).

## Calculation scope

Version **0.1 is in development**. The standard birth form supports dates from 1900 through 2100 and defaults to the sidereal zodiac, Lahiri ayanamsa, mean lunar nodes and whole-sign houses. For unknown or ranged times, Planets shows sampled possibilities. Results near boundaries depend on the exact inputs and historical time-zone data.

In a comparison of 804 synthetic dates, the largest lunar longitude difference was 0.17 arcminutes after updating the terrestrial time model. Future Earth rotation is uncertain. The [design notes](docs/design.md) describe the conventions, measurements and remaining limits. Traditional interpretations are provided for study.

## Local development

Use Node.js 22.12 or newer and npm. From the repository root, run

```sh
npm ci
npm run datasets
npm run dev
```

The dataset command needs Python 3.9+, curl and about 2 GB of temporary space. Run it once per checkout before testing. It extracts planetary and lunar data from the verified JPL DE440s file for the [Drik comparison](docs/models.md). Explore → Ephemeris also includes an experimental Surya Siddhanta reconstruction. It converts the GeoNames dump into static country files and updates their counts. The manual Pages build runs the same command. The browser never contacts the data provider.

Open the local URL printed by Vite. The app uses React and strict TypeScript. It requires no API keys, account or database setup.

| Command | Purpose |
| --- | --- |
| `npm run check` | Verify formatting, lint, run Vitest, type-check and build the static site |
| `npm run test:browser` | Run Playwright and automated accessibility checks against the built site |
| `npm run preview` | Serve the production build locally |
| `npm run format` | Format the TypeScript source, configuration and tests |

Build before running the browser suite. The [test guide](tests/README.md) covers browser setup and manual checks. The production build writes static files to `dist/`. [Publishing to GitHub Pages](docs/publishing.md) is a manual step from `main`.

## Repository layout

| Path | Responsibility |
| --- | --- |
| [src/app](src/app) | Navigation, application state and build-time commit history |
| [src/features](src/features) | Birth entry, chart layouts, readings, timing, Panchang and saved records |
| [src/astrology](src/astrology) | Calculation functions independent of React |
| [src/locations](src/locations) | Local city search and civil time conversion |
| [src/components](src/components), [src/styles](src/styles), [src/assets](src/assets) | Shared controls, responsive styles and artwork |
| [src/workers](src/workers), [src/downloads](src/downloads) | Background searches and file exports |
| [tests](tests) | Unit, integration and end-to-end tests |

See [Contributing](CONTRIBUTING.md) for the pull request process. Use synthetic records for examples and bug reports.

## Copyright and data licences

The hosted app is free to use. © 2026–2027 Rahul Verma. All rights reserved. The current Planets source code is published without a reuse licence. See the [copyright notice](COPYRIGHT.txt). The [public chart collection](public/research/public-charts.json) and its placement exports are separately licensed under CC BY-SA 4.0. Retain the included attribution and licence when sharing. The [city dataset](CITY_DATA.txt) is attributed to GeoNames contributors under CC BY 4.0. The published site includes third-party notices in `LICENSE.txt`.
