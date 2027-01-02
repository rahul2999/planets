# Planets feature roadmap

**First release · 0.1 · In development**

Planets is a free, MIT-licensed Vedic astrology website. Someone opening their first Kundli on a phone should be able to generate and understand a chart in a few steps. An experienced astrologer should be able to inspect the same chart down to individual calculations, compare divisions and save a preferred layout.

**0.1 is one release.** All the first-release features below ship together, including compatibility, Shadbala and Ashtakavarga. The work can land in small pull requests. Later releases will refine the experience and add specialist features as needed.

The prototype calculates charts from birth inputs. Sky snapshot calculates a chart at the current instant for the observing site, defaulting to London. The [README](../README.md) lists the tools visitors can use now.

The 0.1 feature groups are available in the prototype. Filled circles mark available features. See the [advanced feature inventory](#advanced-feature-inventory) for partial and open items. Release verification remains open, including independent checks of complete Shadbala examples, physical phone and screen reader tests, and performance measurements on a mid-range phone. The acceptance table below describes the release criteria.

The current navigation keeps Home, Charts, Research, Saved and Changelog. The daily Panchang opens from Home. After calculating a chart, use Analysis for strengths and rules, the pair view in Charts for matching, and Reports for print previews. CI stays off and Pages publication is manual.

**[Research roadmap](research-roadmap.md)** · Home opens pairs in Charts. Research searches Public charts, My charts and Practice. Public chart evidence and placement exports support analysis in ChatGPT. Next steps cover wider coverage, combined placement matches and group studies.

- [ ] **AI access across Planets.** Extend stable semantic controls, documented JSON schemas, machine-readable settings and reproducible exports to each tool. Make public information discoverable to automated readers. Keep access to private charts and any changes to saved data under explicit user control.

## Product commitments

- **Phones first.** Design each task on a narrow touch screen before adapting it for tablets and desktops. Keep the homepage simple even as analysis tools grow.
- **Web only.** Visitors open a GitHub Pages link. No installation, app store, install prompt or account. Every feature is free.
- **Local calculations.** Serve the site and its datasets as static files. Calculate in the browser without a backend, external calculation API, remote geocoder, analytics, ads or remote fonts.
- **User control.** Let people use a chart without saving it. Keep birth details out of URLs, network requests and diagnostics. Provide portable backups.
- **Explain results.** Give plain-language definitions alongside precise values, rules and settings. Distinguish calculated positions from traditional interpretations. Describe uncertainty and alternative conventions.

## The first visit

The homepage has three jobs. Start a chart, show today's local Panchang and reopen saved work. Keep detailed tables and advanced settings inside the relevant tools.

```text
Planets                           Settings

New birth chart
  Birth date
  Birth time                 Exact ▾
  Birthplace                 Search city
  + Optional details
  [ Generate chart ]

Today's Panchang             Change city
  Tithi · Nakshatra · Sunrise
  View full day

Saved charts                 Import JSON
  Recent charts              View all
```

Keep the chart form usable while location or calendar data loads. Show an import option even when the library is empty. Keep user-entered fields intact when someone switches screens or corrects a validation error.

### Current location and worldwide search

1. On opening the site, try to obtain a current position for the daily Panchang using browser geolocation and the user's permission. Explain the purpose before the first permission request. Respect denial, a saved manual city and the option to turn automatic location off.
2. Use coordinates locally for the day's calculations. Show the selected place, local date and time zone. Let the user correct the city or zone, especially near boundaries. Avoid storing precise device coordinates by default.
3. If permission is denied, unavailable or slow, keep **Search city** immediately available. Never block chart creation or keep prompting. A late location result must not replace a manual selection.
4. Search a bundled worldwide city index by name and alternate spellings. Show region, country and time zone to distinguish namesakes. Allow manual coordinates and zone entry for missing places.
5. Keep today's location separate from birthplace. Offer **Use current location** in the birth form as an explicit choice. Travelling must never change a saved birth chart.

### Birth details and uncertainty

Accept a date, a time with optional seconds and a birthplace. Support 12- and 24-hour input, optional name and notes, a chart for the current moment and manual corrections to coordinates, historical time zone and UTC offset.

Resolve the offset for the birth date. Explain skipped or repeated local times and request clarification when necessary. Show the resolved local time and UTC offset before saving.

Offer **Exact**, **Approximate**, **Time range** and **Unknown**. For uncertain times, flag changing placements and show stable results. If the Moon changes signs during the day, show the possibilities. Omit unreliable houses and ascendants rather than silently choosing a birth time.

## The chart workspace

Open directly to a short summary followed by full-width charts. Start with D1 above D9, including on phones. The page scrolls vertically. Keep the selected person and birth details consistent across views. Refreshing Charts should reopen the same reading in that tab. A private session clears on reload, and a live sky snapshot uses the new time.

```text
Chart name                 Edit · Save · Export
Lagna · Moon sign · Nakshatra · Current Dasha

D1   Rashi                            Options
     [ Full-width chart ]

D9   Navamsha                         Options
     [ Full-width chart ]

[ + Add chart ]           [ Edit layout ]

Planetary positions                         ▾
Birth Panchang                              ▾
```

**Add chart** opens a searchable picker. Append the chosen chart below the current stack, bring it into view and keep the button at the end. Give each chart its own division, style, labels and detail controls. Let people move a chart up or down, drag to reorder, collapse, expand, replace or remove it. Removing a view leaves the saved birth record intact.

Provide **Jump to chart** for long pages. Preserve scroll position when closing a detail panel. On larger screens offer optional two-column comparison and grids. Returning to a phone restores one vertical sequence in the same reading order.

### Starting layouts

| Preset | Contents in reading order | Intended use |
| --- | --- | --- |
| Essentials · default | D1, D9, planetary positions, birth Panchang | First reading |
| Career | D1, D10, D9, active Dasha, transits | Explore career-related divisions and timing |
| Timing | D1, Moon chart, Dasha timeline, transit overlay | Follow a selected date |
| Detailed study | D1, D9, D2, D3, D7, D10, D12, strengths | Inspect multiple divisions |

Start from any preset, change the order and visibility of sections, choose table columns and save named layouts locally. Support duplicate, rename, set default and reset. Let users apply a layout across different people without copying birth data. Keep visual preferences separate from calculation settings.

### Interaction and accessibility

- Use a short mobile navigation bar for Home, Charts, Panchang and More. Keep advanced tools reachable without crowding the homepage. Offer a collapsible sidebar on larger screens.
- Design for one-handed use, touch targets around 44 CSS pixels or larger, visible focus, keyboard navigation, zoom and screen readers. Provide buttons for every drag action.
- Keep the page free of horizontal overflow. Turn dense tables into expandable rows or let users choose columns. Offer a readable table equivalent for every graphic. Show labels alongside colour and symbols.
- Use light, dark and system themes. Launch in English with a glossary and optional Sanskrit terms. Prepare interface strings for Hindi and other languages.

## 0.1 feature checklist

All sections in this checklist belong to the first release. Checked items are available in the app.

### Birth chart and planetary detail

- [x] Calculate the Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu, Ketu and Lagna. Start with the sidereal zodiac, Lahiri ayanamsa, whole-sign houses and mean nodes. Offer true nodes and documented alternative settings. Show Uranus, Neptune and Pluto by default alongside the nine grahas. Remember the choice to hide them in Appearance or Positions.
- [x] Show Lagna, Moon and Sun signs, ruling planets, birth Nakshatra and Pada, current Mahadasha and Antardasha. Include birth Panchang, local sunrise and sunset, lunar month, Paksha, Gana, Nadi, Yoni, Varna, Vashya and naming syllables.
- [x] Provide North Indian, South Indian, East Indian, circular and table views. Default to North Indian. Include Moon and Sun reference charts and Bhava Chalit.
- [x] Show precise longitude, sign, house, Nakshatra, Pada, sign and Nakshatra lords, latitude, declination, daily motion, retrograde and stationary states. Handle several bodies in one house without overlapping labels.
- [x] Select a planet or house to highlight occupants, lordship, conjunctions, aspects given and received, related divisions and periods. Toggle degrees, aspect lines, symbols, abbreviations and full names.

### Calculation preferences

- [x] Save named calculation profiles. Compare two profiles against the same birth inputs and highlight changes to signs, houses, Nakshatras, Dashas and divisional placements. Preserve the original chart until the user saves the changes.
- [x] Offer Lahiri, Raman, KP, True Chitra and custom ayanamsa settings. Distinguish whole-sign, equal and Sripati house calculations. Keep tropical longitudes available for comparison while retaining a Vedic focus.
- [x] Expose the UTC conversion, Julian date, sidereal time, ayanamsa value and longitude conversion. Support decimal or degree-based coordinates, 12- or 24-hour time, Amanta and Purnimanta months, and documented year lengths.

### Divisional charts

- [x] Support the full set of sixteen divisions below. Offer a matrix of planetary placements, linked highlights, chart comparison and Vargottama indicators.
- [x] Explain the selected calculation method and highlight divisions sensitive to the entered birth-time range. Preserve full precision until display.

| Division | Traditional focus | Division | Traditional focus |
| --- | --- | --- | --- |
| D1 Rashi | Birth chart | D16 Shodashamsha | Comforts and vehicles |
| D2 Hora | Resources | D20 Vimshamsha | Spiritual practice |
| D3 Drekkana | Siblings and initiative | D24 Chaturvimshamsha | Learning |
| D4 Chaturthamsha | Property and fortune | D27 Saptavimshamsha | Strengths and weaknesses |
| D7 Saptamsha | Children and lineage | D30 Trimshamsha | Adversity |
| D9 Navamsha | Marriage, dharma and planetary condition | D40 Khavedamsha | Auspicious and inauspicious indications |
| D10 Dashamsha | Career | D45 Akshavedamsha | Character |
| D12 Dwadashamsha | Parents and ancestry | D60 Shashtiamsha | Subtle and karmic indications |

### Dashas and transits

- [x] Calculate the Vimshottari starting lord and balance at birth. Show the 120-year cycle with expandable Mahadasha, Antardasha, Pratyantardasha, Sookshma and Prana periods. Document the year-length convention.
- [x] Jump to today or any date, filter by planet, inspect exact period boundaries and remaining time, add private notes and export selected dates to a calendar.
- [x] Show Gochar positions beside or over the natal chart. Switch the reference between Lagna, Moon and natal planets. Step by day, month or year and compare with the active Dasha.
- [x] List sign and Nakshatra changes, conjunctions, exact contacts, retrograde intervals and upcoming events. Include Sade Sati phases, Dhaiya, Ashtama Shani and Kantaka Shani with entry, exit and re-entry dates.

### Panchang and calendar

- [x] Make Panchang available without a birth chart. Provide daily, weekly, monthly and yearly navigation for the selected location, with previous, next and today controls.
- [x] Show Tithi, Vara, Nakshatra, Yoga and Karana with local transition times. Include sunrise, sunset, moonrise, moonset, phase, illumination, signs, Paksha, lunar and solar months, Ritu, Ayana, Samvatsara and calendar years.
- [x] Include Rahu Kalam, Yamaganda, Gulika Kalam, Brahma and Abhijit Muhurta, Dur Muhurta, Varjyam, Amrit Kalam, Pradosh, Nishita, Horas and day and night Choghadiya.
- [x] Mark Ekadashi, Purnima, Amavasya and Sankranti. Expose the lunar month convention. Explain missing rise or set events and dates spanning midnight.

### Interpretation, relationships and strengths

- [x] Show exaltation, debilitation, Moolatrikona, own and friendly signs, combustion, planetary war, Gandanta, Sandhi and Pushkara positions. Explain natural, temporary and compound friendship, Graha and Rashi Drishti, exchanges and dispositor chains.
- [x] Begin the Yoga library with Gaja Kesari, Budha Aditya, Chandra Mangala, Neecha Bhanga, Viparita Raja, Dharma Karmadhipati, Adhi, Amala, Saraswati, Lakshmi and the five Mahapurusha Yogas. Group related Raja, Dhana, lunar, solar and exchange combinations.
- [x] Check Manglik, Kala Sarpa, Pitru, Grahan, Guru Chandal, Kemadruma and Shakata combinations. For each rule show the selected definition, matched and missing conditions, exceptions, chart highlights and an original explanation. Avoid deterministic predictions.
- [x] Break Shadbala into Sthana, Dig, Kala, Cheshta, Naisargika and Drik Bala. Show units, component arithmetic, totals and thresholds. Include Bhava Bala, Vimshopaka Bala, Ishta and Kashta Phala and planetary Avasthas. Include Harsha Bala, Pancha Vargeeya Bala and Rashmi calculations.
- [x] Provide Bhinnashtakavarga, Sarvashtakavarga, Prastara contributions, sign-wise Bindu totals, Trikona and Ekadhipatya reductions and Shodhya Pinda. Link the charts, numerical heatmap and transit comparison.

### Compatibility

- [x] Use the standalone Compare page or choose both charts on Home. Leave the individual chart open with its own house Profile. Search saved charts or enter either birth without saving. Show the D1 and D9 diagrams side by side with a shared division switch and a larger view for each chart. Compare Moon signs, Nakshatras, seventh houses, Manglik conditions and overlapping Dashas.
- [x] Show the Ashtakoota score out of 36 with each component and maximum. Cover Varna (1), Vashya (2), Tara (3), Yoni (4), Graha Maitri (5), Gana (6), Bhakoot (7) and Nadi (8). Explain exceptions and incomplete inputs.
- [x] Provide a separate South Indian Porutham view and exportable report. Describe the selected tradition and its limits. Avoid a pass or fail verdict on a relationship.

### Library, backup and reports

- [x] Save charts explicitly in local browser storage using IndexedDB. Support search, favourites, tags, folders, recent charts, notes, dated events, editing, duplication, comparison and deletion. Provide a private session and a clear-all option with confirmation.
- [x] Export one chart, selected charts or the whole library to **versioned JSON**. Include original birth inputs, time precision, coordinates, time zone and offset, calculation settings, engine and data versions. Let the user choose whether to include names, notes and layouts.
- [x] Import JSON locally. Validate format, version, fields and ranges, preview records and offer skip, keep both or replace for duplicates. Leave existing records intact on failure. Recalculate from original inputs and flag version changes that may affect results.
- [x] Explain that browser data can be cleared and saved charts do not sync automatically. Offer backup before deletion and warn that exported files can contain sensitive information. Provide a way to hide personal details in views and reports.
- [x] Generate a one-page chart, detailed Kundli, divisional, Dasha, transit, Panchang and matching reports. Let users select sections, names, notes, chart style, paper size and orientation. Preview before printing or saving as PDF.
- [x] Download SVG or PNG charts, CSV calculation tables and ICS events. Label JSON as the format to use for restoring charts.
- [x] Include an in-context glossary and reading guides for Grahas, Rashis, Bhavas, Nakshatras, Vargas, Dashas, Yogas and Panchang. Let users inspect the underlying rule without leaving their chart.

## Advanced feature inventory

This inventory expands the 0.1 checklist. Unchecked items still need work. **Partial** means visitors can already use some of the feature. Independent verification is tracked separately. See the [calculation notes](advanced-tools.md) for formulas, assumptions and search limits. The two requests for Sarvatobhadra refer to one diagram.

### Siddhantas and the atlas

- [x] **Drik Siddhanta.** Compare a separate D1 chart using JPL DE440s in Explore → Ephemeris. Seven apparent longitudes at two UTC instants are checked against JPL Horizons. See [model notes](models.md) for scope and accuracy limits.
- [ ] **Partial** · **Sri Surya Siddhanta.** The [Makaranda reconstruction](models.md#bija-and-regional-panchangas) includes two Manda methods, selectable Bija corrections, four Panchang end times and a [local checker for printed entries](models.md#check-a-printed-entry). The examples cover 16 endings from the Darbhanga university calendar and a separate Patna edition, plus planetary positions from Darbhanga. [Aaditya](models.md#aaditya-day-labels) has four dated cover labels checked at Kashi sunrise, including one discrepancy. Its interior time legend remains unconfirmed. [Regional checks](models.md#regional-evidence) cover 72 endings and 36 positions from a separate six-city calendar plus three Mainpuri sunrises. The printed tables and their time legends still need verification for Aadityavaahini, Sanskrit Academy, Surya, Prayaagraaja, Parmaartha and Paaraankusha.
- [x] **World atlas.** The December 2026 GeoNames sample had 514,361 US records (193,778 populated places plus areas and named sites) and 5,039,733 elsewhere. Choose a country for extended search. The small city index, aliases and manual entry remain available. Calculations use the selected coordinates and time zone locally.
- [x] **Historical charts.** Enter Gregorian or Julian dates from 5400 BCE to 5400 CE. Keep estimates clearly labeled for remote eras.

### Divisions and houses

- [x] **Standard Vargas.** D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D16, D20, D24, D27, D30, D40, D45, D60, D81, D108 and D144. Show positions and divisional longitudes.
- [x] **Variants.** Checked individual mappings with worked examples for six D2 methods including Kashinatha, five D3 including Somanatha, two each for D4, D5 and D8, three D9, two D11, three D30 and two each for D81 and D108. The [test cases](../tests/unit/astrology/varga.test.ts) distinguish the named rules from generic alternatives.
- [x] **Custom charts.** Divide D-m again by D-n. Support D1 through D300, cyclic or noncyclic, from Aries or the original sign. Parity offsets include 1/7, 1/9, 1/5, 1/11 and 1/3. Modality offsets are 1/5/9 or 1/9/5. Element offsets are 1/4/7/10 or 1/10/7/4.
- [x] **Amsa rulers.** Inspect Parashara’s rulers across the sixteen Vargas.
- [x] **Nadyamsas.** Compare Rajan and Santhanam names for 150 ordinals in uniform and unequal divisions. See [model notes](models.md) for the ordering and spelling convention.
- [x] **Bhava Chalit.** Use Lagna, Moon or Sun with whole signs, equal 30° houses, nine Padas, Sripati, Porphyry, KP/Placidus, Koch, Regiomontanus, Campanus, axial rotation, Polich/Page or Alcabitius. Choose a start or midpoint where applicable.
- [x] **Boundary timing.** Find the time before and after the chart when Lagna or a planet changes divisional sign. Report search limits.

### Grahas, projections and sensitive points

- [x] **Bodies and motion.** Nine grahas, three outer planets, longitude, latitude and distance with their three rates of change. See Positions and Ephemeris.
- [x] **Upagrahas.** Gulika, Mandi and the other nine points. Choose sunrise or 06:00 local mean time, portion start/middle/end, and Saturn or the unruled eighth portion. Choose reflection or the 53°20′ method for Vyatipata.
- [x] **Special Lagnas.** Lagna, Bhava, Hora, Ghati, Sree, Indu, Vighati, Pranapada, Bhrigu Bindu and all twelve Varnadas.
- [x] **Arudhas.** All house Padas from Lagna, Moon and Sun, using natal or divided ruler longitudes. Include primary and dual Graha Arudhas for nine planets.
- [x] **Other points.** Kunda, Yogi, Sahayogi, Avayogi and the Deha, Prana, Mrityu and Trisphuta points of Prasna Marga.
- [x] **Jaimini.** Seven or eight Chara Karakas, Brahma, Rudra and Maheswara.
- [x] **Special degrees.** Lords of the 64th Navamsha and 22nd Drekkana with four D3 mappings. Show Ayudha, Sarpa, Pakshi and other Drekkana images. Include 36 Sahams.
- [x] **Mrityu and Pushkara Bhaga.** Planetary degrees, Moon conventions including Saravali and Phala Deepika, and start, middle or end alignment for the degree window.

### Nakshatras, calendar and observation

- [x] **Nakshatra-first charts.** Put the star, Pada and ruler beside the ascendant and planetary positions throughout the chart stack. Keep them visible when changing the first house or switching divisions.
- [x] **Tara and Latta.** Show occupied and owned Navataras from Moon and Lagna. Include Karma, Samudayika, Sanghatika, Jati, Desa and the other special Taras. Show natal and transit star aspects alongside Latta.
- [x] **Special Tithis.** Janma, Dhana, Bhratri, Matri and the remaining house-based lunar days.
- [x] **Panchanga.** Weekday, lunar year and month, Tithi, Nakshatra, Yoga, Karana, Hora, Kaala, sunrise, sunset and ayanamsa. Include change times, Rahu Kalam, Gulika Kalam, Yamaganda, moonrise, moonset, Moon sign change and 24 Hora end times.
- [x] **Time conventions.** Compare sunrise, 06:00 local mean time and civil-clock measures for weekdays, Hora and Kaala. Include the sign for each twelfth of a Hora, five minutes in a sixty-minute hour.
- [x] **Monthly tools.** Panchang, ephemeris, sign and star transitions, and exact directed aspects including the 3rd, 4th, 5th, 7th, 8th, 9th and 10th.
- [x] **Zodiac.** Lahiri, Raman, KP, Usha-Shashi, Fagan-Bradley, tropical and custom offsets. Deva-datta uses the Giri correction to Lahiri. The earlier approximation remains available.
- [x] **Observation.** Geocentric or topocentric, geometric or apparent, true or mean nodes. Choose geometric center, geometric upper limb or apparent upper limb for sunrise and sunset.

### Strengths, Yogas and learning

- [x] **Ashtakavarga.** Bhinna, Prastara, reduced scores and Shodhya Pindas in the divisions.
- [x] **Strengths.** Shadbala, Ishta and Kashta, Vimsopaka and Vaiseshikamsa with six, seven, ten and sixteen divisions. Include Tajaka Pancha Vargeeya, Dwadasa Vargeeya and Harsha Bala.
- [x] **Avasthas.** Age, alertness, mood and Sayanadi activity. Select a division for alertness and mood. Compare D1 or divisional relationships and permanent or compound friendship.
- [x] **Yoga study.** Check D1 and divisional charts, compare their matches, inspect evidence, read benefits and challenges and print a selected division. Include Nabhasa patterns, house Yogas, exchanges and exact conjunctions.
- [x] **Yoga catalogue.** Check all [184 indexed Yoga definitions](yoga-index.md) in D1 and every supported division. Each entry has a number, source, example and tested counterexample. The [selection notes](yoga-rules.md) distinguish this Planets index from the 387 total rules. The original count came without an itemized list.
- [x] **Learning aids.** Marana Karaka Sthana with occupied and owned houses, color-coded permanent, temporary and compound relationships, Pachakadi relationships, own signs, exaltation, debilitation, Moolatrikona, Graha and Rasi Drishti, Argala and Virodha Argala.

### Dasha systems

- [x] **Year measures.** Fixed 365.2425-day and 360-day years, custom day counts, solar motion and 360 Tithis.
- [x] **Starting stars.** Moon, Lagna, Kshema, Utpanna, Adhana, Mandi, Gulika, Trisphuta, Sun, Bhrigu Bindu, Pranapada and planetary stars.
- [x] **Nakshatra systems.** Vimshottari, Ashtottari, Kalachakra, Yogini, Dwisaptati Sama, Shattrimsa Sama, Dwadasottari, Chaturaseeti Sama, Satabdika, Shodasottari, Panchottari and Shashtihayani. Explain applicability and support Tribhagi where defined.
- [x] **Rasi systems.** Narayana with strength overrides, Lagnamsaka, Padanathamsa, Sudasa, Drig, Lagna and Atmakaraka Kendradi, Trikona, Parashara and K. N. Rao Chara, Yogardha, Sthira/Chara/Ubhaya Paryaaya, twelve-house Shoola, Niryana Shoola, Brahma, Sthira, Rudramsa Mandooka, Navamsa and Varnada. Rank signs and planets, override specific choices and test alternative progressions. See [checked conventions](models.md) for the scope of verification.
- [x] **Other systems.** Moola from Lagna, Lagna/Moon or Lagna/Moon/Sun, Tara, Atmakaraka Kendradi Graha, Patyayini, Sudarsana Chakra, Rasi-Bhukta Vimshottari, Tithi Ashtottari and Tithi Yogini.
- [x] **Event timing.** Find Maha, Antar, Pratyantar, Sookshma, Prana and Deha by date, time and zone. Inspect entry charts, Vargas, longitudes and Panchang. Track Jupiter, Saturn, Rahu and Ketu from each major and minor sign or its lord’s natal sign.

### Transits and Chakras

- [x] Compare Saturn, Jupiter and nodal returns by local year and age with the running Vimshottari periods. Track nodal reversals separately and inspect each direct or retrograde crossing. See [calculation notes](models.md).

- [x] Open Transits directly from a chart. Inspect the current sky, switch the house reference and step in local time. Now resumes live updates. The selected instant survives refresh without changing the birth details.

- [x] **Gochar.** Read from natal or D9 Lagna and Moon. Compare any birth and transit divisions. Show Tara, Murthi, Vedha, Ashtakavarga and Kakshya scores, special-star contacts, Nakshatra aspects and Latta.
- [x] **Transit calendar and search.** Graph monthly scores from Moon and Lagna, Vedha, Ashtakavarga, Kakshya and Tara. Find previous and next degree-and-minute offsets from natal planets, Sahams or sign starts.
- [x] **Chakras.** Kalachakra from natal Sun or annual Lagna, Kota/Durga from natal Moon, alternate seeds, Sarvatobhadra, Surya and Chandra Kalanala, Sudarsana, Shoola and Tripataki.
- [x] **Overlays.** Superimpose different natal and moving Vargas, such as birth D9 and transit D10.

### Annual, mundane and event charts

- [x] **Tajaka.** Year, month, approximately 2½ days, 5 hours, 25 minutes and 2 minutes. Compare mean and true solar motion and inspect sunrise charts. Use natal or progressed Lagna and Moon-star seeds for compression.
- [x] **Pravesha.** Annual, monthly and daily Tithi returns. Annual and monthly Yoga and Nakshatra returns.
- [x] **Mundane charts.** Swearing-in terms in days or years, Aries and Capricorn solar years, solar months, annual and monthly full Moons, lunar year/month/day and financial year. Fit all 41 supported Dasha systems to event intervals.
- [x] **Event boundaries.** Previous and next conjunction, opposition, sign, Nakshatra, Navamsha or other Varga change. Compress periods between successive events or across the stay in a sign. Test consecutive event windows with every supported schedule.
- [x] **Eclipses and progressions.** Previous and next lunar, local solar and global solar eclipses. Progress the Sun by one divisional unit or advance a chart by a custom number of years for a new life cycle.

### KP and Prasna

- [x] **KP.** Nakshatra lords and five sublevels for planets and cusps. Find bodies and cusps sharing a planet’s star or subinterval.
- [x] **Numbered questions.** 1–108 for Rasi and Navamsha, 1–249 for KP sign, star and sub, and 1–1800 for Prasna Lagna across sixteen Vargas.

### Personalization

- [x] **Display and printing.** Customize light and dark colors, text size, table spacing and fonts, and the print heading. Use North, South, irregular South and East Indian diagrams.
- [x] **Names and notes.** English, Sanskrit and regional scripts for chart, planet and sign labels. Save notes with the chart.

## Building and verifying 0.1

### Implementation order

1. **Mobile shell.** Set up strict TypeScript, React and Vite. Build responsive navigation, the form, stacked SVG views and layout editing with synthetic charts. Keep a visible sample label until real calculations are available.
2. **Shared calculation engine.** Keep TypeScript calculation modules independent of React. Package the worldwide city index, historical time-zone rules and astronomical data locally. Verify redistribution rights and test data size on a phone. Record the source, version, method and valid range of each dataset.
3. **Chart and time calculations.** Resolve civil time, astronomical time scales, Julian dates, sidereal time, planetary and lunar positions, nodes, motion, horizon events and the ascendant. Derive D1, Vargas, Dashas, transits and Panchang from the same inputs. Move lengthy searches and calculations into Web Workers.
4. **Analysis and personal use.** Connect the rules, strengths, compatibility, saved charts, reports and learning tools. Keep calculation profiles distinct from appearance. Show effective settings, including ayanamsa, nodes, house method, Dasha year and calendar convention, in calculation details and reports.
5. **Release verification.** Test from a static project subdirectory on real phones and desktop browsers. Run checks locally during prototyping. Publish prototype updates manually from merged main.

### Acceptance checks

| Area | What must work before release |
| --- | --- |
| First visit | Create a chart on a narrow phone without signing in, saving, granting location access or opening advanced settings. Verify the form stays usable during a slow location lookup. |
| Location | Test permission granted, denied, unavailable and timed out. Switch cities across time zones. Confirm a location update cannot alter a manually chosen city or saved birthplace. |
| Layouts | At 320, 390 and 430 CSS pixels, scroll from D1 to D9, add D10, reorder by button, save a custom layout and reopen it. Rotate the device and test a wide desktop. Verify no clipped controls or page-wide horizontal scrolling. |
| Accessibility | Complete the same tasks by keyboard and screen reader, with enlarged text, in light and dark themes. Test touch interactions on iOS Safari and Android Chrome. |
| Portability | Export a synthetic library, import into a clean browser and compare inputs, placements, periods and layouts. Test duplicate, malformed, older and unsupported files, plus unavailable or full storage. |
| Privacy | Inspect network traffic during search, calculation, saving and export. Verify no Planets request carries birth details or coordinates. Confirm every feature works without a paid service or account. |
| Correctness | Check independent numerical references, leap days, repeated and skipped local times, fractional offsets, high latitudes, midnight, sign and Pada boundaries, divisional cusps, stations and nested Dasha boundaries. |
| Performance | Measure first useful display, data transfer, chart recalculation and scrolling on a mid-range phone. Keep navigation responsive while computing events and loading large datasets. |

**Proposed accuracy targets.** Evaluate 1900–2100, targeting one arcminute for planetary, lunar and ascendant longitudes and one minute for rise, set and Panchang transitions under matching conventions. These are goals to test. Publish measured errors, supported ranges and exceptions before claiming accuracy. Flag results close enough to a boundary that uncertainty could change a classification.

## After 0.1

Use feedback to prioritize improvements. Keep later work unnumbered until there is a clear reason to release it.

- Refine mobile layouts, speed, accessibility, explanations and Hindi localisation. Expand regional festival calendars, reference material and alternate calculation conventions.
- [x] **Muhurta date-range search.** Search 1–90 sunrise dates with activity presets, personal Tara Bala and Chandra Bala, duration and period filters and reasons for each match.
- [x] **Additional Dashas.** Yogini, Ashtottari, Chara, Kalachakra and Narayana are included in the [advanced feature inventory](#advanced-feature-inventory) with the other supported systems. The period views explain starting points and the conditions for conditional Dashas.
- [x] **Specialist tools.** Jaimini Karakas, Arudha and Upapada, special Lagnas, Upagrahas, KP, Prashna, annual solar returns (Varshaphala), Tajaka and Sudarshana Chakra are available.
- [x] **Birth Time Explorer.** Compare candidate charts across divisions, inspect the timeline of Lagna and Moon changes and add dated notes.
- [x] **Encrypted backups.** Protect a library download with a passphrase and unlock it locally to preview the records before import.
- Add further divisions as needed.

### Phased feature backlog

These phases describe an order of work after 0.1. Each checkbox covers a single user task. **Extend** means the underlying calculation or screen already exists. **Add** means the workflow is missing. **Verify** means we need a named convention and a worked example before deciding whether a new calculation is necessary.

Keep the [product commitments](#product-commitments) throughout. Reuse the current chart, time zone and calculation settings. Put the next useful action beside the result, keep detailed evidence expandable and check each addition at 320 and 390 px. Check off a calculation only after testing an independent example and a boundary case.

#### Phase 1 · Find important dates

Start with the [transit finder](../src/features/timing/TransitFinder.tsx). It already finds sign and Nakshatra changes, conjunctions, stations, natal contacts and lunar phases. Use its existing date controls and event chart for the following searches.

- [x] **Extend · Pada crossings.** Filter by planet, Nakshatra and quarter. Show the previous and next Pada, exact local time and direction. Keep repeat visits during retrograde motion.
- [x] **Extend · Sensitive crossings.** Find entry and exit times for Gandanta, Pushkara Navamsha and Pushkara Bhaga. Label each definition separately. Add exact contacts with natal Bhrigu Bindu.
- [x] **Extend · Planetary condition.** Show intervals of exaltation, debilitation, combustion and D1–D9 Vargottama. Distinguish the time spent in a sign from the moment a planet reaches a specific degree.
- [x] **Add · Exchanges and Yogas.** Search for upcoming mutual sign exchanges and selected time-dependent Yogas. Show the planets, rule, start and end. Clearly distinguish combinations in the moving sky from contacts with a birth chart.
- [x] **Verify · Yogatara contacts.** Establish the reference stars, epoch, coordinate system and contact tolerance. Show which star was used and distinguish its position from a Nakshatra boundary.
- [x] **Extend · Personal month.** Combine the Gochar scores, ingresses, exact hits, eclipses and Dasha changes in one filterable calendar. Give each month a short summary. Open an event and return to the same day and filters.
- [x] **Extend · Reminders.** Let users choose events or a custom date, set a lead time and export one calendar file with optional alarms. Include Hora and return dates. Explain that the calendar app delivers reminders after the browser closes.

Test a midnight crossing in two zones, an interval spanning the search boundary and a planet crossing the same point three times. Each result must open the same instant shown in the list.

#### Phase 2 · Plan a day

- [x] **Extend · Daily timeline.** Align local Lagna changes, Hora, Choghadiya, Muhurtas and excluded intervals on a scrollable sunrise-to-sunrise view. Show what is active now and the next change. Allow filtering by Hora lord.
- [x] **Add · Regional timing.** Offer Gowri Panchang and Panchaka Rahita with separate rules, time boundaries and reasons. Let users apply either to the existing Muhurta search.
- [x] **Add · Pancha Pakshi.** Explain how the birth bird was selected. Show its changing activities by day and night, with the option to add them to the daily timeline.
- [x] **Verify · Bhuta and Vela.** Identify the intended time divisions and reference points before adding them to the day view. Keep lunar Vela calculations separately labelled.
- [x] **Extend · Birth and daily Panchang.** Explain the selected Tithi, its deity associations, Dina Nakshatra and combinations of weekday, Tithi and Nakshatra. List matching dates for a chosen planet and show which rule qualified each date.
- [x] **Extend · Lunar calendar.** Add a visual phase grid with illumination and local transition times. Link full and new Moons, Sankranti and observances to the daily view. Offer a printable personal year of selected dates.
- [x] **Extend · Vedic birthdays.** List upcoming Tithi and Nakshatra anniversaries across saved charts. Label the return method, open the existing Pravesha chart and offer calendar export.

Check days with a skipped or repeated civil hour, a Tithi that changes before sunrise and locations without a sunrise. Explain unavailable results.

#### Phase 3 · Study a chart in context

- [x] **Extend · Nakshatra explorer.** Browse stars and Padas by ruler, traditional attributes and deity. Select a planet to connect its natal and divisional stars to active periods, transits and the existing Latta and aspect tables.
- [x] **Extend · Tara Bala.** Build a table using each natal graha as the starting point. Show inclusive counts, Tara groups and the daily Moon alongside the existing Moon-based Tara Bala and Chandra Bala filters.
- [x] **Verify · Unequal Nakshatras.** Document the source boundaries and treatment of Abhijit. Offer an explicit comparison with the equal-star system and identify which calculations use each scheme.
- [x] **Add · Lunar subdivisions.** Show Chandra Kriya, Avastha and Vela with their input longitude and interval. Add a graha-by-graha Amsha and Tithi table with the reference point stated for each calculation.
- [x] **Extend · Divisional study.** Compare dignity across planets and Vargas in one matrix. Open the existing Amsa ruler and strength details from a cell. Add two-way Rashi Tulya Amsha and Amsha Tulya Rashi views with a labelled reference chart.
- [x] **Verify · Drekkana names.** Compare Jagannatha and Parivritti examples against the five existing D3 mappings. Add an alias when results agree across all signs and thirds. Add a method only for a distinct rule.
- [x] **Extend · Points and obstacles.** Show angular distance to Mrityu Bhaga alongside the existing range. Explain the Badhaka house and lord. Compare Fortuna with Punya Saham using explicit day and night conventions.
- [x] **Extend · Prashna.** Add a table of traditional cautions beside the Prashna Marga Sphutas. Show the matched condition, supporting values and any missing inputs for each rule.

#### Phase 4 · Connect periods, events and comparisons

- [x] **Extend · Period changes.** Display Mahadasha and Antardasha junctions together, including the outgoing and incoming lords, their stars and concurrent transits. Let the user inspect either side of a boundary.
- [x] **Verify · Mudda Dasha.** Check the annual starting lord and duration against a worked solar return. Compare with compressed Vimshottari before adding a distinct annual option alongside Patyayini.
- [x] **Extend · Ashtakavarga interpretation.** Read the same transit from Lagna, Moon and the active Mahadasha lord. Link each explanation to the relevant Bindu contributions and reductions.
- [x] **Extend · Event journal.** Let a dated note include optional time, place and zone. Reopen the event with its Dashas, transits and Yoga matches. Mark date-only entries as approximate. Optionally read a photo timestamp locally, confirm the zone and discard the image.
- [x] **Extend · Two-person overlay.** Superimpose two people's chosen divisions in Compare. Label each person's planets, allow swapping the reference and keep the current side-by-side view available.
- [x] **Extend · Research filters.** Search saved records by Jaimini Karaka, planet, Nakshatra, Pada and division. Show counts, matching charts and the active seven- or eight-Karaka scheme. Provide fictional practice charts for repeatable comparisons.

#### Phase 5 · Explain and personalize

- [x] **Extend · Guided readings.** Bring together D1 and D9 evidence for Rahu, Ketu and Atmakaraka. Explain cancellation of debilitation and other qualifying conditions using the existing rule results. Link each statement to the relevant placement.
- [x] **Add · Visual references.** Offer a searchable index of Karakas and traditional associations, including Nara Chakra, body and finger diagrams, planetary deities and divisional rulers. Describe the symbolism without making health predictions.
- [x] **Add · Optional practice notes.** Provide sourced cultural context for traditional practices connected with Nakshatras, Doshas, D30, Vimshottari periods, eclipses and transits. Explain any mantra or Vishnu Sahasranama verse selection. Keep spiritual interpretations optional and avoid numerical claims about karma.
- [x] **Extend · Personal workspace.** Let users pin a compact selection of current periods, daily timings, upcoming events and chart shortcuts to a named layout. Allow printing those selections together. Keep Home simple by default.

Use local files and calendar exports for portable workflows. Keep account services, paid tiers, device extensions and background notification services outside the scope of the website.

### Further improvements

- [x] Show remaining Hora and Kala time and add Kala Chakra to the daily timeline.
- [x] Compare standard and alternate Arudha rulers in birth and divisional charts.
- [x] Pin frequently used chart tools and find studies using accented spellings and common Hindi keywords.
- [x] Read the detailed Kundli from Explore. Browse house interpretations and search special points and Sahams on screen. Keep print and PDF optional.
- [x] Highlight standout birth placements, show the supporting conditions and link each reading to its house profile.
- [x] Compare Vimshottari major periods and subperiods, explain the balance of support and pressure, and open an outlook from Timing.
- [x] Follow the six Vimshottari levels on mobile and compare period lengths across Timing, Explore, Predictions, Reports and chart comparisons.
- [x] Connect twelve life topics to house rulers, occupants, full aspects and upcoming Dashas. Compare the next period change and open its house directly.
