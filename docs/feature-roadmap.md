# Planets feature roadmap

**First release · 0.1 · In development**

Planets is a free, MIT-licensed Vedic astrology website. Someone opening their first Kundli on a phone should be able to generate and understand a chart in a few steps. An experienced astrologer should be able to inspect the same chart down to individual calculations, compare divisions and save a preferred layout.

**0.1 is one release.** All the first-release features below ship together, including compatibility, Shadbala and Ashtakavarga. The work can land in small pull requests. Later releases will refine the experience and add specialist features as needed.

The prototype calculates charts from birth inputs. A separate fictional sample is available for learning the controls. The [README](../README.md) lists the tools visitors can use now.

The 0.1 feature groups are available in the prototype. Check marks track implementation. Release verification remains open, including independent checks of complete Shadbala examples, physical phone and screen reader tests, and performance measurements on a mid-range phone. The acceptance table below describes the release criteria.

The current navigation keeps Home, Charts, Saved and Changelog. The daily Panchang opens from Home. After calculating a chart, use Analysis for strengths and rules, Compare for matching, and Reports for print previews. CI stays off and Pages publication is manual.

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

Open directly to a short summary followed by full-width charts. Start with D1 above D9, including on phones. The page scrolls vertically. Keep the selected person and birth details consistent across views.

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

All sections in this checklist belong to the first release. The checkboxes track work, not separate releases.

### Birth chart and planetary detail

- [x] Calculate the Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu, Ketu and Lagna. Start with the sidereal zodiac, Lahiri ayanamsa, whole-sign houses and mean nodes. Offer true nodes and documented alternative settings. Keep optional outer planets hidden by default.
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

- [x] Select two saved charts or enter either person's details without saving. Compare D1 and D9, Moon signs, Nakshatras, seventh houses, Manglik conditions and overlapping Dashas.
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
- Add a Muhurta date-range search with activity presets, personal Tara Bala and Chandra Bala, custom filters and explanations for each candidate window.
- Extend timing with Yogini, Ashtottari, Chara, Kalachakra, Narayana and other applicable Dasha systems. Explain eligibility for each.
- Add specialist tools for Jaimini Karakas, Arudha and Upapada, special Lagnas, Upagrahas, KP, Prashna, Varshaphala, Tajika and Sudarshana Chakra.
- Extend birth-time uncertainty checks into a Birth Time Explorer with candidate charts, transition timelines and event notes. Add further divisions and optional encrypted backups as needed.
