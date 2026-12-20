# Design

Planets has one static entry point, [index.html](../index.html). Vite builds relative asset paths for hosting under a project subdirectory. Serve the bundle over HTTP. React renders the interface and strict TypeScript checks both the components and the calculation code. The app uses system fonts and draws the wheel with SVG.

## Chart model

[chart.ts](../src/astrology/chart.ts) holds an invented chart and a pure placement function. Longitude is an integer number of arcminutes from 0 through 21599, starting at Aries. Sign indices run from 0 through 11. Dividing longitude by 1800 and taking the integer part gives the sign. The remainder gives degrees and minutes within the sign.

The rising sign fills house 1. Count forward from it, wrapping at twelve signs. The wheel starts the first house at the left and counts counterclockwise. For example, a Sun at 12° 24′ Leo appears in house 4 when Taurus rises.

[Workspace](../src/features/charts/Workspace.tsx) renders one ordered list of cards. Every chart uses one calculated instant, including a sky snapshot. [Kundli](../src/features/charts/Kundli.tsx), the [wheel and list](../src/features/charts/Wheel.tsx) share each card's selection.

## Local state

[App](../src/app/App.tsx) keeps unsaved details in memory and routes with fixed fragments. [Library](../src/features/library/library.ts) stores records in IndexedDB on explicit save. Only validated version 1 birth inputs enter from JSON. Optional metadata includes favourites, tags, folders and up to 200 dated notes. Versioned backups describe the engine, city data and calculation methods. Restore recalculates positions and validates the entire batch before a single IndexedDB transaction. Skip compares all birth fields. Replace matches the name, date, civil time, precision, place and coordinates and keeps the last matching file record. Optional named layouts are merged separately without overwriting names. Private sessions use in-memory storage and do not open the normal library. Layouts and the chosen daily city use local storage separately. Storage is scoped to the browser origin. Other pages served on the same origin can access that storage.

[Home comparison](../src/features/birth/HomeCompare.tsx) keeps two choices in the active session. Saved charts are referenced by ID so edits and deletes take effect. A manually entered birth stays in memory until cleared or reloaded. Neither choice appears in the URL. Both entry points open [Compare](../src/features/reading/Compare.tsx) with the first chart's settings. Each record needs a confirmed place and a single instant. Changing the displayed division leaves the D1 matching inputs unchanged. The matching report starts with the selected second chart.

[Day](../src/features/panchang/Day.tsx) uses a city time zone or, with permission, device coordinates and the device time zone. An explicit daily city takes precedence. The snapshot shares that city. With neither a city nor an authorized location, London supplies the coordinates and time zone. The [local city index](../src/locations/atlas.ts) uses a reduced [GeoNames snapshot](../CITY_DATA.txt). Coverage is incomplete. Enter coordinates and a zone for smaller places or to correct city centres. The index is a separate static JavaScript file of about 848 KB compressed. It loads for city entry, location selection or restoration of an earlier place. A new visitor can see the home page without loading the index. No search query leaves the page.

## Calculation scope

- [Civil time](../src/locations/time.ts) resolves browser time-zone rules for 1900–2100. It round-trips candidate offsets, rejects skipped times and asks which occurrence to use for a repeated time. Historical zone data can vary by browser. Unknown and ranged times use 25 samples. Brief changes can be missed. Approximate times use a 15-minute check on either side of the given time.
- [Sky](../src/astrology/sky.ts) uses bundled Astronomy Engine 2.1.19 for apparent geocentric ecliptic coordinates of date. The sidereal offset advances a J2000 reference with precession and nutation. Lahiri is the default. Raman and KP are approximate alternatives. Rahu uses a mean ascending node or the instantaneous lunar orbital plane. Ketu is opposite. Speed uses a centred one-hour interval. The eastern horizon intersection uses local apparent sidereal time and true obliquity.
- Whole signs start at the rising sign. [Divisions](../src/astrology/varga.ts) use full-precision sidereal longitudes, including unequal D30 parts and sign-relative D60. The Sun and Moon views shift the house origin. The [wheel](../src/features/charts/Wheel.tsx) separates nearby labels while retaining their tick positions.
- [Vimshottari](../src/astrology/timing.ts) starts with the lord of the birth Moon's Nakshatra. Elapsed fraction determines the first balance. By default each 365.25-day year contributes to a 120-year cycle. Subperiods start with the parent lord and split in proportion to the nine durations. The end of a period belongs to the next one.
- [Panchang](../src/astrology/calendar.ts) uses the Sun and Moon for Tithi, Nakshatra, Yoga and Karana. Vara starts at local sunrise with civil date fallback at polar locations. Amanta months begin at conjunction. Rise and set assume a sea-level observer. Missing events can occur at high latitudes or across date boundaries.
- [Analysis](../src/astrology/analysis.ts) shows explicit traditional rules, six strengths and Ashtakavarga points before and after reduction. Schools differ on exceptions. Comparison uses the same settings for both charts. [Matching](../src/astrology/matching.ts) uses the four-class Vashya and directional Gana and Yoni tables of the Muhurta Chintamani tradition. The first chart supplies the bride row unless reversed. Tara counts both ways. Recognized exceptions are separate from the total. The Tamil view uses the ten displayed tests independently, with a strict Rajju rule and either direction for Vasiya. These are selected conventions, without a pass threshold. The downloadable text report omits identifiers. A single birth time is required for both people.

## Interactive tools

- [Chart cards](../src/features/charts/ChartCard.tsx) share one planet selection. Each card keeps its own division, display style and collapsed state. The [layout editor](../src/features/charts/LayoutEditor.tsx) supports dragging and explicit move buttons. The [guide](../src/features/charts/ChartGuide.tsx) is available from every page.
- [Chara Karakas](../src/astrology/indicators.ts) rank by degrees within a sign. The seven-body scheme combines the parental roles. The eight-body scheme counts Rahu backwards. Exact ties are flagged. Arudha Padas project the distance to the classical sign lord from that lord. If the result lands on the source sign or its opposite, use the tenth sign from that result. Tara Bala counts inclusively from the birth Moon's Nakshatra in a repeating nine-star sequence.
- The [transit finder](../src/astrology/transits.ts) runs in a [dedicated worker](../src/workers/transits.ts). It compares positions six hours apart for 31, 90 or 366 days and narrows a detected crossing to a one-second interval. This is a search tolerance. Model uncertainty still applies, and brief changes between samples can be missed. Contacts are conjunctions in longitude with a natal planet or Lagna. Stations cover Mars through Saturn in the displayed planet order. Eclipse times are global peaks shown in the chart's time zone.
- [Muhurta search](../src/astrology/windows.ts) intersects planetary hours and Choghadiya windows for seven local dates. Daylight and night are each divided into twelve Horas and eight Choghadiya periods. Filters can remove overlaps with Rahu Kalam, Yamaganda and Gulika. Lunar details refer to the midpoint of the intersection. A date with missing solar events can have fewer windows.
- A current-sky snapshot uses the selected city's local date and time, including which occurrence of a repeated hour corresponds to the instant. Opening a snapshot leaves the unfinished home form intact.

## Measured differences

An offline comparison used an independent Moshier ephemeris and Lahiri reference at 804 synthetic instants, one per quarter from 1900 through 2100. Latitudes ranged from 60° south to 60° north. Maximum absolute differences in arcminutes were as follows.

| Sun | Moon | Mars | Mercury | Jupiter | Venus | Saturn | Mean node | True node | Lagna |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.048 | 0.167 | 0.176 | 0.152 | 0.157 | 0.339 | 0.219 | 0.002 | 0.732 | 0.119 |

The Moon’s largest difference fell from 1.166′ to 0.167′ on the same dates. The earlier maximum occurred on 5 October 2100. This is agreement with another model, especially for future dates when Earth rotation cannot yet be measured. [Delta T](../src/astrology/deltaT.ts) converts UT to terrestrial time consistently in the main page and transit worker. It uses Espenak–Meeus before 1999 and interpolates through 1999 into US Naval Observatory January TT−UT1 observations for 2000–2026 and projections for 2027–2033. After 2033 the app extrapolates 0.33 seconds per year plus 32 seconds per squared century from the last point. UTC approximates UT1. This convention does not predict future leap seconds.

The [lunar tests](../tests/unit/astrology/deltaT.test.ts) include two late-century regressions. This sample gives no bound for other instants, settings, polar latitudes, rise and set, or transition times. Small differences can change signs, divisions and period boundaries. [Reference tests](../tests/unit/astrology/sky.test.ts) keep three fixed comparisons in the local suite.

## Strength conventions

[Shadbala](../src/astrology/strength.ts) follows the six-part division in Brihat Parashara Hora Shastra, chapter 27, with the choices below. One Rupa equals 60 Virupas. Compare within the same convention. The component checks exercise arithmetic, angular knots, war transfers and missing sunlight. An independent end-to-end comparison against a published worked chart is still needed.

- Sthana adds exaltation, seven divisions, parity, angularity and decan. D1 Moolatrikona earns 45, own sign 30, other sign rulers 20, 15, 10, 4 or 2 by D1 compound friendship. Dig measures separation from the weak angle, using the astronomical meridian.
- Kala uses apparent solar time for noon, a waxing Moon and unaccompanied-by-malefics Mercury as benefics, doubled lunar Paksha, day or night thirds, a sunrise weekday, unequal daylight and night hours, and 360-day years and 30-day months counted from 714404108573 days on 1 January 1860. Declination scales against 23.45 degrees with doubled solar Ayana. A classical pair from Mars through Saturn within one degree transfers the absolute pre-war difference toward the more northerly planet. Missing solar anchors withhold the result.
- Cheshta uses solar Ayana, lunar Paksha and the folded fast-point angle from the mean/true midpoint for the others. Mean longitudes use JPL approximate elements table 2a advanced to date. Mercury and Venus exchange the mean and fast points with the Sun. Naisargika uses the seven fixed ranks. Drik takes signed quarters with special Mars, Jupiter and Saturn sectors capped at 60 before weighting.
- [Other measures](../src/astrology/measures.ts) use Sripati centers for house strength, sixteen weighted divisions for Vimshopaka, five age stages and proportional exaltation rays. Ishta and Kashta cap motion at 60. The two Tajika measures are evaluated on the displayed sky with Egyptian bounds and repeating planetary decans. They do not generate annual return charts.
- Trikona subtracts each trine minimum. Ekadhipatya preserves zero pairs and two occupied signs. For one occupied sign, the empty sign retains at most the occupied count and drops to zero if equal or smaller. Two empty signs take the lower value or zero if equal. The seven classical planets determine occupancy and the planetary multiplier.

## Profiles and chart views

[Calculation profiles](../src/features/reading/Profiles.tsx) live separately from layouts. The active chart keeps its own copy of the settings. Comparing a profile previews the changed signs, house positions, quarters, divisions and first Dasha end. Applying it changes the working chart. Earlier JSON files retain the original defaults.

True Chitra sets the propagated ecliptic position of Spica opposite Aries, using J2000 ICRS coordinates and linear proper motion without annual aberration. Custom uses the entered J2000 offset plus precession and nutation. [Bhava Chalit](../src/astrology/houses.ts) shows whole signs, equal houses centered on Lagna, or Sripati centers at thirds between angles. Planet tables and CSV follow this choice. Varga diagrams and sign-based rules retain their sign reference.

Dasha years can use 360, 365.2422, 365.25 or 365.25636 days. The Purnimanta dark fortnight takes the month following the next new moon. Stationary means less than 0.01 degree per day in either direction for Mars through Saturn. The optional outer planets are shown separately. Regional Yoga and Dosha definitions differ. The displayed rules cover selected placements and cancellations.

## Longer searches and calendar markers

The timing worker compares moving longitudes for conjunctions, groups station boundaries into retrograde intervals clipped to the search, and checks Saturn's sign every two days from three years before the selected time to 31 years afterwards, within 1900–2100. A return before reaching the opposite sign is marked as re-entry. Phase labels use the birth Moon. Ashtakavarga transit columns read unreduced natal planet and sign points.

[Observances](../src/astrology/observance.ts) flag lunar days touching the local date. These markers do not determine religious fast dates. The southern Samvatsara cycle starts with Chaitra (Prabhava in 1987). Shaka and Vikrama use this same lunar year boundary. Ritu and Ayana use the sidereal solar sign. Pradosh spans the first fifth of night, Nishita the middle fifteenth, Brahma the 48 minutes starting 96 minutes before sunrise. The star-based windows use four of sixty proportional parts, including both Varjyam intervals in Mula.

## Reading a chart and preparing a report

The [rule viewer](../src/features/reading/Rules.tsx) groups the implemented definitions, shows the chart evidence for a selected rule and highlights the planets involved in D1. A planet exactly on the node axis does not satisfy the strict Kala Sarpa enclosure test. A matching placement describes a traditional condition. It cannot establish an outcome.

[Interpretations](../src/features/reading/interpretations.ts) pair each of the 21 Yoga rules with a traditional theme and an illustrative challenge. The challenges are modern examples of how a strength can be overused. The seven Dosha checks pair a possible concern with a constructive response. These examples are editorial, separate from the calculated matches. They do not score a Yoga or predict an event.

The matching calculation supplies the D1 planets that satisfy each Yoga. Multiple qualifying pairs can share a planet. The detail view lists it once, with its sign, whole-sign house and any applicable dignity or combustion flag. Planetary strength, aspects and periods are context for interpretation. They do not change the displayed rule unless the definition explicitly includes them. Analysis includes unmatched examples for comparison. The optional report includes all matches regardless of the current search.

For a single time, Positions compares the divisional rising signs with the signs one minute before and after the birth. An approximate time uses 15 minutes on either side. For a range, Planets compares 25 evenly spaced samples including the endpoints. It omits Lagna when the time is unknown. These checks can miss short changes between samples.

[Reports](../src/features/reports/Reports.tsx) uses the working chart. Matching can use the second birth entered in Compare without saving it. Transit reports sample local noon on the chosen date. The browser handles printing and PDF output. The default one-page layout uses D1, D9 and positions. Custom selections, print scaling and browser headers can change pagination. Names, birth details and notes are opt-in. Chart positions, periods and dates can still identify someone.
