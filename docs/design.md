# Design

Planets has one static entry point, [index.html](../index.html). Vite builds relative asset paths for hosting under a project subdirectory. Serve the bundle over HTTP. React renders the interface and strict TypeScript checks both the components and the calculation code. The app uses system fonts and draws the wheel with SVG.

## Bookmark icons

The header and scalable favicon share [stars.svg](../src/assets/stars.svg). After editing it, run `node scripts/icons.mjs` with Chrome installed to refresh the 512 px favicon and the 180 px Apple touch icon. Both render directly from the vector. The touch icon has an opaque background so Apple can apply its own corner mask.

## Chart model

[chart.ts](../src/astrology/chart.ts) holds an invented chart and a pure placement function. Longitude is an integer number of arcminutes from 0 through 21599, starting at Aries. Sign indices run from 0 through 11. Dividing longitude by 1800 and taking the integer part gives the sign. The remainder gives degrees and minutes within the sign.

The rising sign fills house 1. Count forward from it, wrapping at twelve signs. The wheel starts the first house at the left and counts counterclockwise. For example, a Sun at 12° 24′ Leo appears in house 4 when Taurus rises.

[Workspace](../src/features/charts/Workspace.tsx) renders one ordered list of cards. Every chart uses one calculated instant, including a sky snapshot. [Kundli](../src/features/charts/Kundli.tsx), the [wheel and list](../src/features/charts/Wheel.tsx) share each card's selection.

## Local state

[App](../src/app/App.tsx) routes with fixed fragments. [Chart reload](../src/app/chartReload.ts) uses tab-scoped session storage on page hide. Reloading either Charts mode restores the single chart and the pair independently. Saved records resolve by ID after the library opens. Unsaved births, including an entered comparison, are validated before reuse. A live sky has no stored birth or coordinates. Its clock starts at the new page load. Private sessions skip restoration. The app clears the temporary entry when it starts. [Library](../src/features/library/library.ts) stores records in IndexedDB on explicit save. Only validated version 1 birth inputs enter from JSON. Optional metadata includes favourites, tags, folders and up to 200 dated notes. Versioned backups describe the engine, city data and calculation methods. Restore recalculates positions and validates the entire batch before a single IndexedDB transaction. Skip compares all birth fields. Replace matches the name, date, civil time, precision, place and coordinates and keeps the last matching file record. Optional named layouts are merged separately without overwriting names. Private sessions use in-memory storage and do not open the normal library. Layouts and the chosen daily city use local storage separately. Storage is scoped to the browser origin. Other pages served on the same origin can access that storage.

[Optional backup encryption](../src/features/library/protection.ts) wraps the complete library JSON, including any selected layouts. Version 1 uses Web Crypto to derive a non-extractable AES-256-GCM key from the UTF-8 passphrase with PBKDF2-HMAC-SHA-256, 600,000 iterations and a fresh random 16-byte salt. Each file has a fresh random 12-byte IV. The format and version are authenticated as additional data. Import checks the 16 MB limit, format, version and fields before key derivation, then authenticates the file and validates the library before showing the usual restore preview. Encryption errors stop export.

[Home comparison](../src/features/birth/HomeCompare.tsx) keeps two choices in the active session. Saved charts are referenced by ID so edits and deletes take effect. A manually entered birth stays in the current tab and can be restored with an active comparison. Neither choice appears in the URL. Home opens [pair mode](../src/features/reading/Compare.tsx) under Charts at `#charts/pair` with the first chart's settings. An old `#compare` link resolves to the pair or focuses the Home widget at `#home/compare` when either choice is unavailable. Research and Home share the two choices. Research filters stay in memory when moving between tabs. Each record needs a confirmed place and a single instant. Changing the displayed division leaves the D1 matching inputs unchanged. The matching report starts with the selected second chart.

[Day](../src/features/panchang/Day.tsx) uses a city time zone or, with permission, device coordinates and the device time zone. An explicit daily city takes precedence. The snapshot shares that city. With neither a city nor an authorized location, London supplies the coordinates and time zone. The [local city index](../src/locations/atlas.ts) uses a reduced [GeoNames snapshot](../CITY_DATA.txt). Coverage is incomplete. Enter coordinates and a zone for smaller places or to correct city centres. The index is a separate static JavaScript file of about 848 KB compressed. It loads for city entry, location selection or restoration of an earlier place. A new visitor can see the home page without loading the index. No search query leaves the page.

## Calculation scope

- [Civil time](../src/locations/time.ts) resolves browser time-zone rules for 1900–2100. It round-trips candidate offsets, rejects skipped times and asks which occurrence to use for a repeated time. Historical zone data can vary by browser. Unknown and ranged times use 25 samples. Brief changes can be missed. Approximate times use a 15-minute check on either side of the given time.
- [Sky](../src/astrology/sky.ts) uses bundled Astronomy Engine 2.1.19 for apparent geocentric ecliptic coordinates of date. The sidereal offset advances a J2000 reference with precession and nutation. Lahiri is the default. Raman and KP are approximate alternatives. Rahu uses a mean ascending node or the instantaneous lunar orbital plane. Ketu is opposite. Speed uses a centred one-hour interval. The eastern horizon intersection uses local apparent sidereal time and true obliquity.
- Whole signs start at the rising sign. [Divisions](../src/astrology/varga.ts) use full-precision sidereal longitudes, including unequal D30 parts and sign-relative D60. The Sun and Moon views shift the house origin. The [wheel](../src/features/charts/Wheel.tsx) separates nearby labels while retaining their tick positions.
- [Vimshottari](../src/astrology/timing.ts) starts with the lord of the birth Moon's Nakshatra. Elapsed fraction determines the first balance. By default each 365.25-day year contributes to a 120-year cycle. Subperiods start with the parent lord and split in proportion to the nine durations. The end of a period belongs to the next one.
- [Panchang](../src/astrology/calendar.ts) uses the Sun and Moon for Tithi, Nakshatra, Yoga and Karana. Vara starts at local sunrise with civil date fallback at polar locations. Amanta months begin at conjunction. Rise and set assume a sea-level observer. Missing events can occur at high latitudes or across date boundaries.
- [Analysis](../src/astrology/analysis.ts) shows explicit traditional rules, six strengths and Ashtakavarga points before and after reduction. Schools differ on exceptions. Comparison uses the same settings for both charts. [Matching](../src/astrology/matching.ts) uses the four-class Vashya and directional Gana and Yoni tables of the Muhurta Chintamani tradition. The first chart supplies the bride row unless reversed. Tara counts both ways. Recognized exceptions are separate from the total. The Tamil view uses the ten displayed tests independently, with a strict Rajju rule and either direction for Vasiya. These are selected conventions, without a pass threshold. The downloadable text report omits identifiers. A single birth time is required for both people.

## Interactive tools

The chart tool finder matches common Hindi terms and accented spellings while preserving Devanagari vowel marks. The optional shortcut row holds up to six destinations. Each saved ID identifies a tab, section, tool and specific period system. Only recognised entries from the current directory can open. Search text and chart data are excluded. Private sessions use the same in-memory store as other preferences. If a write fails, shortcuts remain usable in the current view and the finder explains the limitation.

- [Chart cards](../src/features/charts/ChartCard.tsx) share one planet selection. Each card keeps its own division, display style and collapsed state. The [layout editor](../src/features/charts/LayoutEditor.tsx) supports dragging and explicit move buttons. The [guide](../src/features/charts/ChartGuide.tsx) is available from every page.
- [Chara Karakas](../src/astrology/indicators.ts) rank by degrees within a sign. The seven-body scheme combines the parental roles. The eight-body scheme counts Rahu backwards. Exact ties are flagged. Arudha Padas project the distance to the classical sign lord from that lord. If the result lands on the source sign or its opposite, use the tenth sign from that result. Tara Bala counts inclusively from the birth Moon's Nakshatra in a repeating nine-star sequence.
- [Quick transits](../src/features/timing/QuickTransit.tsx) can count houses from the moving transit Ascendant, a fixed sign selected on the diagram, or the birth reference when a birth chart is open. The [reference calculation](../src/features/charts/reference.ts) preserves the Ascendant and all longitudes. A fixed sign persists across time steps. Chart reload validates the selection independently of D1 and the natal comparison table. The Home dialog keeps a local choice while it is open.
- The [transit finder](../src/astrology/transits.ts) runs in a [dedicated worker](../src/workers/transits.ts). It compares positions six hours apart for 31, 90 or 366 days and narrows a detected crossing to a one-second interval. This is a search tolerance. Model uncertainty still applies, and brief changes between samples can be missed. Contacts are conjunctions in longitude with a natal planet or Lagna. Stations cover Mars through Saturn in the displayed planet order. Eclipse times are global peaks shown in the chart's time zone.
- [Muhurta search](../src/astrology/windows.ts) intersects planetary hours and Choghadiya windows in a local worker for 1–90 consecutive civil dates, starting at sunrise. The default is seven dates. The last night can extend into the next civil date. Daylight and night are each divided into twelve Horas and eight Choghadiya periods. Filters can remove overlaps with Rahu Kalam, Yamaganda and Gulika. Lunar details refer to the midpoint of the intersection. A date with missing solar events can have fewer windows. The activity shortcuts suggest Amrit for general use, Char for travel, Labh for study and Shubh for ceremonies. These are editable starting points. In a birth chart the simple nine-group Tara Bala filter accepts groups 2, 4, 6, 8 and 9. The Chandra Bala filter accepts counts 1, 3, 6, 7, 10 and 11. Both count inclusively from the natal Moon, by Nakshatra and sign respectively. These common rules omit occasion and fortnight exceptions. A match only describes the selected criteria.
- A current-sky snapshot uses the selected city's local date and time, including which occurrence of a repeated hour corresponds to the instant. Opening a snapshot leaves the unfinished home form intact.

### Pada crossings

In Transits → Transit finder → Padas, choose the destination star and quarter. The [crossing search](../src/astrology/crossings.ts) tests all 108 boundaries at multiples of 3°20′ along each six-hour arc. It refines each crossing separately to within 0.1 seconds and opens the chart on the entering side. Direction follows longitude, including retrograde returns and the Revati–Ashwini boundary. An excursion that reverses entirely between samples can be missed.

At 343°20′, Mercury crossed directly on 9 March 2025, returned on 20 March and crossed directly again on 24 April. With Lahiri, the [three tests](../tests/unit/astrology/crossings.test.ts) differ from independent Moshier times by at most 77 seconds. Against the 2025 Budha Pada Gochar table for Redmond, the time differences are about 9–16 minutes, with longitude differences below 0.5′. Slow motion near a station can amplify small differences in longitude.

### Sensitive crossings

Transits → Transit finder → Sensitive pairs entries and exits, including intervals already active at the start or continuing past the end. Both timestamps open the corresponding chart. [Shared rules](../src/astrology/sensitive.ts) use half-open ranges including the lower longitude. Gandanta extends 48 arcminutes on each side of 0°, 120° and 240°. Pushkara Navamsha uses the two selected ninths per sign. Pushkara Bhaga counts the entire numbered degree (21st in fire, 14th in earth, 24th in air and 7th in water). Lunar Bhaga is a separate Moon-only convention from Jataka Parijata I.58, shared with Special degrees. Exact Bhrigu Bindu contacts use half the forward arc from natal Rahu to the Moon, added to Rahu. A wrap through Aries leaves the direction unchanged.

The [reference tests](../tests/unit/astrology/sensitive.test.ts) check the April 2024 solar crossing through Pisces and Aries and the May Pushkara boundaries against independent Moshier/Lahiri times with a five-minute tolerance.

### Planetary conditions

Transits → Transit finder → Conditions uses the same [peak longitudes and combustion limits](../src/astrology/placements.ts) as chart analysis. Sun through Saturn have exaltation and debilitation signs. The opposite degrees are 180° apart. Each visit and each crossing of the degree within it can be inspected independently.

Combustion uses the chart's longitude-separation convention, with smaller limits for retrograde Mercury and Venus. This is a traditional indicator. Actual visibility depends on observing conditions. Compare Surya Siddhanta IX.6–8 and X.1 for the underlying rising and setting measures. A six-hour sample can miss a very short interval.

Vargottama compares the moving D1 and standard D9 signs of all nine grahas. See Brihat Jataka I.14. A change from a dual sign's final ninth to a movable sign's first ninth starts a separate row even when the signs still match across divisions. [Reference tests](../tests/unit/astrology/conditionVisits.test.ts) check the April 2024 Sun, Moon and Mercury against independent Lahiri values.

### Sky Yogas

Transits → Transit finder → Sky Yogas uses moving signs only. [The search](../src/astrology/yogaVisits.ts) checks all 21 distinct pairs from Sun through Saturn for mutual sign rulership (Parivartana, Phaladipika VI.32–34). It also applies the sign rules for Gaja Kesari, Budha Aditya and Chandra Mangala in the [Yoga index](yoga-index.md). The rules identify a configuration. They do not assess its strength or predict a personal outcome.

Only a change of sign by a participant can open or close a window. Filtering by either planet returns the same interval. [Regression tests](../tests/unit/astrology/yogaVisits.test.ts) compare independent Moshier/Lahiri ingresses in 2025, including overlapping Moon–Mars and Jupiter–Venus exchanges. The usual sampling and clipping limits apply.

### Yogatara contacts

Transits → Transit finder → Yogatara searches one of [27 reference stars](../src/astrology/yogatara.ts) at a time. Identifications follow the *Indian Nakshatras* table in Bhatnagar’s *Astronomical dating from Rigveda to Mahabharata*. There are alternative identifications. For Purva Bhadrapada, the table’s 1950 longitude of 352°47′ agrees with Alpha Pegasi (HIP 113963), although the table names Beta Pegasi. Planets uses Alpha, also identified in Roy, *Sidereal Ecliptic Coordinate System of Suryasiddhanta*, Indian Journal of History of Science 54.3 (2019). For doubles, the catalogue IDs specify the selected component.

Hipparcos right ascension and declination are in ICRS at epoch J1991.25. Apply linear proper motion in Julian years, dividing the catalogue RA rate by the cosine of the starting declination. Rotate to the true ecliptic of date and apply the same zodiac offset as the planet. The stellar model omits annual aberration, parallax and radial velocity. The six-hour search refines a crossing of zero longitude difference to 0.1 seconds with no orb. This compares longitude only. Nakshatra boundaries, visibility and angular separation are distinct questions.

The [tests](../tests/unit/astrology/yogatara.test.ts) check selected 1950 longitudes within 4′, the Spica anchor under True Chitra and a Moon–Spica crossing on 21 January 2025 against an independent ephemeris. The contact time is invariant under a common change of zodiac origin.

### Personal month

The calendar groups instants by date in the selected transit time zone. It searches beyond month boundaries to include events near midnight, then filters by local date. Daily BAV and SAV use the moving planet’s sign at local noon. The event buttons open the chart at the event itself. Eclipse times are global maxima and do not imply local visibility. The April 2024 solar eclipse fixture checks local dates against NASA’s eclipse tables.

### Calendar reminders

The reminder list stays in memory while Transits is open. A custom date uses the transit clock and its choice of occurrence during a repeated hour. Hora intervals use the chart location and its sunrise date. They divide daylight and the following night into twelve parts each, displayed in the selected transit zone. For example, noon in Los Angeles on 8 June 2025 corresponds to 00:30 on Monday in New Delhi. The first Hora there belongs to the Moon and begins at approximately 05:23 IST, matching the published Panchang sunrise to the minute.

An RFC 5545 calendar contains UTC instants, event titles, generated identifiers and optional display alarms. Hora entries have end times. The lead time applies to the whole selection. Calendar apps control whether imported alarms are delivered. Planets adds no birth record, notes or location fields. The file can reveal any personal text entered as a custom title.

### Daily timeline

Open Daily timeline in either Panchang. The displayed instant selects a sunrise day, including the preceding night before dawn. Daylight and night each have fifteen equal Muhurtas. Rows split at changes, including the start and end of exclusion periods. The local eastern horizon is sampled every two minutes and refined to half a second at a sign change. Rapid polar reversals may be missed. For New Delhi on 9 June 2025 the published Udaya Lagna table gives Gemini from 05:50 to 08:05 IST. The regression allows two minutes for model and coordinate differences.

### Regional timing

The Tamil Gowri schedule uses the eight distinct slots per half-day convention, including Soram on Monday night and Rogam at the end of Saturday night. Monday daylight starts with Amirdha then Visham. Panchaka uses the full 30 Tithis and the sunrise weekday. On 9 June 2025 in Delhi, the published sequence starts with Chora, Rahita and Roga, with a lunar boundary around 09:35 IST. The worker splits windows before testing duration and midpoint strength. The optional Both setting intersects the two rules. Incomplete solar days are omitted when filtering.

### Pancha Pakshi and daily cycles

In Daily timeline, choose Pancha Pakshi. Birth Moon stars 1–5, 6–11, 12–16, 17–21 and 22–27 follow the Vulture, Owl, Crow, Cock, Peacock sequence in Shukla and reverse in Krishna. This two-fortnight convention differs from fixed-star tables. The daily schedule uses the weekday and fortnight at sunrise. Each daylight and night fifth carries the main activity from G. R. Narasimhan’s Pancha Pakshi summary tables, scaled to actual local daylight and night. For example, a waxing Monday begins with Crow walking then ruling. Sub-activities are outside this schedule.

For Bhuta, H. R. Seshadri Iyer’s New Techniques of Prediction, volume I, gives a Sunday sequence of Fire, Air, Ether, Earth and Water starting at sunrise for 18, 24, 30, 6 and 12 minutes, then reversed. Repeat fixed elapsed intervals until the following sunrise. Dina Vela uses the half-watch order from Jataka Parijata chapter 9. Eight equal intervals in each of daylight and night start on Sunday with Tamas, Sattva and Rajas in rotation. Monday begins with Sattva. The separately labelled Chandra Vela divides the Moon’s progress within its Nakshatra into 36 equal arcs.

### Birth and daily Panchang

Tithi and planet dates uses the deity sequence of Muhurta Chintamani 1.3. Dina Nakshatra means the star at the most recent local sunrise. The selected weekday, Tithi and star are checked together for Dwipushkar and Tripushkar. The published Delhi Tripushkar interval on 6 July 2025 includes 21:45 IST. A second regression checks the 24 April 2024 full Moon just before Delhi sunrise, while the previous weekday still applies. Planet dates use sunrise weekday and Vimshottari star rulers, including the nodes. They sample sunrise only. Opened dates use the regular noon view.

### Lunar calendar

The lunar grid shows approximate illuminated fraction at local noon from Sun–Moon longitude separation. Brightness is drawn on the right while waxing, independent of the observer’s orientation. Six-hour brackets locate quadrant crossings, Ekadashi, Amavasya, Purnima starts and solar sign entries. The calculation refines each transition to 0.1 seconds and groups it by local civil date. These are angular transitions, not regional fasting decisions. April 2024 phase tests use the US Naval Observatory table with a two-minute tolerance and compare UTC with Tokyo.

The grid updates the daily selection. Add dates across months, then print only the selected year. The list is held in memory and clears when leaving the Panchang. The print view omits the chart name, coordinates and birth details.

### Vedic birthdays

Saved → Vedic birthdays calculates the next exact Tithi and Nakshatra Pravesha for each saved chart using its settings. The worker receives only calculation inputs. It skips unresolved locations, time ranges and unknown birth times. Hide details hides the birthday panel. Calendar titles contain a chart number and method only. Chart numbers follow the saved collection order at export time.

Annual Tithi Pravesha restores the natal Moon–Sun longitude difference. Nakshatra Pravesha restores the natal Moon longitude. Both use the existing requirement that the Sun occupy its birth sign. Search from the later of the current time and 300 days after birth to exclude the birth transit. A second match within 35 days is included. This lists exact returns rather than sunrise festival dates. For 1 January 2000 at 12:00 UTC, independent Lahiri Moshier calculations give Moon returns on 16 December 2025 and 12 January 2026, then a phase return on 13 January. Tests allow five minutes.

### Nakshatra explorer and Tara Bala

Explore → Nakshatras uses 27 equal arcs of 13°20′. Each Pada covers 3°20′. The directory uses the matching tables for syllables, Gana, Yoni and Nadi. The Swati example pairs Vayu with Rahu and its quarters run from Sagittarius to Pisces in D9. Use the chart source buttons to inspect a placement. The date selects local noon at the chart location. Ruler matches use the active birth Moon Vimshottari major period and subperiod. Transit contacts mean occupancy of the same equal star. Latta and aspects use the existing Special points rules.

Tara Bala counts inclusively from each natal graha to the daily Moon, repeating every nine. For example Punarvasu to Pushya is Sampat and Pushya to itself is Janma. Panchang uses its displayed instant, including birth time on first opening a birth chart. Other starting planets are for comparison. Personal Muhurta filters still use the natal Moon.

### Star boundaries and lunar parts

Explore → Nakshatras compares the same D1 longitude across four partitions. The equal 27-star grid is used by Padas, Tara Bala and Vimshottari. Muhurta Chintamani 6.53 assigns the last quarter of Uttara Ashadha and the first fifteenth of Shravana to Abhijit, from 276°40′ to 280°53′20″. This is the existing 28-star convention for special Taras, 28-star Chakras and the grouped Ashtottari and Shashtihayani Dashas.

For comparison, Sewell and Dikshit, The Indian Calendar (1896), article 38, tabulate unequal ending points. Reconstruct them from the tabulated widths. Stars 2, 6, 9, 15, 18 and 24 use half a unit, and 4, 7, 12, 16, 21 and 26 use one and a half. Others use one unit. Garga takes 13°20′ per unit with no separate Abhijit. Brahma Siddhanta takes 13°10′35″ and places the 4°14′15″ balance after star 21, from 276°42′15″ to 280°56′30″. These tables do not change the chart. At 22° the two historical methods yield Krittika and the equal scheme yields Bharani.

The Prasna Marga arc method divides the Moon’s current 800′ star into 60 Kriyas, 12 Avasthas and 36 Velas. At 400′ into a star the one-based values are 31, 7 and 19. Intervals include the start and exclude the end. Amsha numbers count from the D1 sign boundary. Directed 12° steps from a chosen graha are exploratory. The calendar Tithi uses the Moon measured forward from the Sun.

### Divisional study and Drekkana names

Strengths uses the standard Vargas and the selected friendship settings. The seven classical planets have dignity and Vimsopaka details. Nodes show their signs. Amsa rulers and Shodasa contributions are available only for divisions in the sixteen-chart scheme.

In Divisions, Rashi Tulya Amsha reads the chosen division’s signs in D1 whole houses. For example, D9 Venus in Aries falls in house 11 from a Gemini D1 Lagna. Amsha Tulya Rashi reads D1 signs from the chosen divisional Lagna. D9 is the Navamsha example. Other divisions extend this as a comparison tool. The chart keeps the reference Asc and the table includes the projected Lagna separately.

Jyotish Digest (October–December 2009, Jagannatha Drekkana table) starts each element at its movable sign and advances four signs per third. Taurus gives Capricorn, Taurus and Virgo. Parivritti Drekkana runs continuously from Aries, giving Cancer, Leo and Virgo for Taurus. Across all 36 thirds, Parivritti agrees with Cyclic. Jagannatha differs from each of the five earlier choices. Exact 10° and 20° boundaries start the next third.

### Special degrees and points

Mrityu Bhaga distance is the absolute difference between the longitude within the sign and the numbered degree in the selected table. At 19.75° Aries the Sun is 0.25° from 20°. It is inside the End range [19°, 20°) and outside the Start range [20°, 21°). The Badhaka convention counts whole signs inclusively from D1 Lagna. Movable signs use house 11, fixed signs 9 and dual signs 7. Use the classical ruler of that sign. For Gemini it is Sagittarius, ruled by Jupiter.

Fortuna follows the day and night lot of Fortune convention. Add Moon minus Sun to Lagna by day and reverse the luminaries at night. Punya uses the existing Tajaka arc test (Hayana Ratna, discussion of Punya Sahama). With Lagna 60°, Sun 350° and Moon 20°, the day arc crosses zero and excludes Lagna. Fortuna is 90° and Punya 120°. Both night results are 30°. Without a local solar day, both formulas remain visible and neither is assigned to the chart.

### Prashna Marga comparisons

Chapter 6 checks Trisphuta (Lagna + Moon + Gulika) in Ashlesha, Jyeshtha or Revati, and independently in the final ninth of a water sign, starting at 26°40′. Verse 46 uses Prana = 5 × Lagna + Gulika, Deha = 8 × Moon + Mandi and Mrityu = 7 × Gulika + Sun. Reduce to [0°, 360°) before comparing. Flag Deha or Mrityu only when strictly greatest. Check Mrityu against those same three stars and separately against the supplied birth star. Never infer that star from the question Moon.

Special points retains Gulika for Deha by default and offers Mandi. The numbered Prasna comparison starts with Mandi. It substitutes the selected midpoint for Lagna only and keeps the chart time and location. These are selected traditional conditions for study. The table omits predictive outcomes and reports unavailable inputs separately from unmatched rules.

### Period changes and annual Mudda Dasha

Transits → Period changes starts at the next available change near the search date. The first Antardasha belongs to the Mahadasha lord. Its length is the main duration times the subperiod lord’s years divided by 120, following the Vimshottari rule in Brihat Parashara Hora Shastra. For example, Jupiter inside Moon lasts 10 × 16 / 120 years (16 months). A shared boundary has one entry. Before and After use consecutive whole seconds on either side. Outgoing and incoming stars are natal. The transit table uses the inspected instant.

Explore → Events → Solar return → Year offers Mudda Dasha for a full return interval starting at or after birth. K. S. Charak, A Textbook of Varshaphala, chapter V, advances the Moon’s birth star by the completed years, preserving the fraction traversed. In the worked 41st year, (40 + 11 − 2) modulo 9 gives 4 in Sun-first order, or Rahu. Of 54 nominal days, 54 × 572 / 800 = 38.61 remain and 15.39 wrap to the end. The latter follows subtraction to keep all 360 days. Scale the entire cycle to the actual interval between the two selected solar returns. This matches compressed Vimshottari with the progressed natal Moon and shares its subdivisions. The return Moon is a separate seed. Sunrise display does not shift the return instant.

### Reading the Analysis tables

Navatara uses each natal longitude counted from the Moon’s birth Nakshatra, inclusively, repeating after nine stars. For example, counts 5, 14 and 23 are all Pratyak. The Tara themes follow the traditional ninefold sequence used for Tara Bala. The short examples for natal planets and Lagna are editorial prompts. They are separate from the Moon’s daily Tara and make no claims about specific outcomes.

Shadbala compares the full total with the planet’s minimum before rounding. Meeting the minimum suggests capacity to express the lord’s indications, including pressure. The Dasha cards use that distinction to explain supportive, mixed and challenging placements. The examples do not add votes to the period label. No individual Shadbala or BAV is assigned to Rahu or Ketu. If the required sunrise or sunset is missing the strength reading stays unavailable.

For each active Vimshottari lord, use its transit sign at the selected instant to read the original D1 point matrix. Use the birth Lagna for the house number. Compare the planet’s raw BAV with 4 and the sign’s raw SAV with 28. A sign can have wider support while a particular planet has fewer than 4 points. SAV already includes BAV, so the reading compares them without adding them together. A date choice uses local noon in the birthplace, subject to the displayed period range. The date-specific reading covers 1900–2100 and applies only to the selected instant.

### Transit Ashtakavarga

Transits → Ashtakavarga compares one transiting sign from three natal origins. Count inclusively from Lagna, Moon or the active Mahadasha lord’s natal sign. Reference changes affect the house and its theme. Natal BAV and SAV remain fixed for the sign. The Mahadasha view is an additional comparison. The eight contributors are the seven classical planets and Lagna. Nodes may serve as references, with no separate BAV or contribution.

Use 4 as the midpoint of eight and 28 as the rounded 337 / 12 sign average. These benchmarks apply only to raw Bindus. The evidence table shows the selected classical planet first and lists the contributors to each raw value. Trikona removes the minimum across each trine (5, 3, 4 becomes 2, 0, 1). Ekadhipatya uses the existing paired-sign and occupancy rules before Pinda. See M. S. Mehta, Ashtakvarga, for the distinction between the initial points and the two reductions.

### Event journal

Transits → Private timeline notes stores the event wall clock, zone, optional place and repeated-hour selection with the chart. The default location is the birthplace and the initial clock zone is the selected transit zone. An event place supplies its own zone unless overridden. Old entries without zones use the birth zone. Date-only entries use approximate local noon. Reject gaps and require an occurrence for repeated clock times. Resolve the absolute instant once for the natal Vimshottari periods and event chart. Yoga rules use the event D1 and its location. Transit houses in the table count from the natal Lagna.

The optional JPEG reader inspects up to the first 512 KiB in memory. It uses Exif DateTimeOriginal (0x9003) and OffsetTimeOriginal (0x9011) in the APP1 Exif directory. A camera offset alone cannot identify a time zone. Confirm the zone and occurrence before adding the entry. The file input is cleared immediately. No image, path, GPS tags or camera details are stored. Enter times manually for other formats or unavailable metadata. The privacy option for anonymous backups excludes events.

### Comparison overlay and research

The overlay uses the South Indian fixed-sign layout. Aries is the second cell of the top row and signs continue clockwise. Each person’s planets and Asc are projected independently with the standard division method. Whole houses count inclusively from the selected Lagna. For example, 30° falls in Capricorn in D9 (the ninth sign from fixed Taurus). Aries is H4 from that Lagna and H2 from Pisces. Switching the reference changes only the house numbers. Pair mode retains the first chart’s calculation settings for both people. The existing connection tables continue to use the shared side-by-side division.

[Public charts](../src/features/research/PublicCharts.tsx) reads one static JSON file from the same origin when requested. Searches run locally. The [validator](../src/features/research/catalogue.ts) checks identity links, dates, clock conversion and corroborating references. Source links open only on request. The [build script](../scripts/research.mjs) uses the same [calculation functions](../src/features/research/dataset.ts) as filtered downloads. It accepts only published IDs, excludes New entries and preserves credits. Review the [data guide](research-roadmap.md#public-charts-today) before adding records.

Research uses each saved chart’s own settings. Chara Karakas rank the natal arcs within each sign as in the existing Indicators view. The seven-body scheme combines parental roles. The eight-body scheme includes Rahu at 30° minus its degree, following Jaimini Upadesha Sutras, chapter 1. Ketu never receives a rank. Equal arcs are flagged. Apply the selected division to the planet’s longitude and use the equal 27-star grid with four 3°20′ Padas per star. All filters must match a single placement. Count each matching chart once. A missing place, unresolved clock, time range or unknown time is counted as skipped. The practice set uses three fictional inputs, calculated by the same functions as saved charts.

### Guided readings

Summary follows the natal Chara Karaka ranking into D9. For example, Rahu at 2° competes at 28° only in the eight-body scheme. Exact ties retain planet order. See Brihat Parashara Hora Shastra, chapters on Karakas and Karakamsha, and Jaimini Upadesha Sutras, book 1. The house prompts and node themes are interpretive.

Phaladeepika 7.26–30 describes several cancellation conditions. The shared Neecha Bhanga test covers the occupied and exaltation sign lords in a kendra from Lagna or Moon. For a Sun in Libra these are Venus and Mars. Either lord in H1, H4, H7 or H10 from either origin suffices for this screen. Kemadruma uses the Yoga list’s companion and angular tests. These checks do not assert a Raja Yoga outcome. Repeating them on D9 is an exploratory convention. Each disclosure shows the chart-local positions used.

### Visual references

Explore groups the chart’s placements by the existing Amsa names for each of the sixteen divisions. Brihat Parashara Hora Shastra 3.18 lists the seven planetary deities. Chapter 6 gives the division sequences. In D30, 5° Aries begins Vayu while 5° Taurus begins Kubera. The sign lord is shown for D1. Chara roles use the same scheme as Analysis.

The Nara Chakra diagram follows Nakshatra Mandala (British Association of Vedic Astrology, 7 March 2009, slide 24). Krittika always starts at the head. Birth placements annotate this fixed sequence without rotating it. Other traditions use different maps. The separate finger graphic shows the four finger mounts described in What You Should Know About Palmistry. Both are symbolic references only.

### Optional practice notes

Only Explore → Practice notes displays these interpretations. Each note separates the calculated detail, a historical practice or explicitly modern prompt, and its source. Taittiriya Brahmana 3.1 supplies the stellar ritual context. Brihat Parashara Hora Shastra 6–7, 46, 56 and 92 distinguish the uses of D30 and D20, Vimshottari and junction rites. The app’s existing 48′ Gandanta convention is an angular approximation independent of the time intervals in chapter 92. The full hymn example in chapter 56 refers to a particular sub-period discussion. Anushasana Parva 149 is the hymn source. There is no chart-specific assignment of verses.

Bhagavata Purana 10.82 describes a solar eclipse gathering. The displayed next eclipse is the earlier global solar or lunar peak. The test checks 8 April 2024 at 18:17 UTC against NASA’s eclipse catalog. Brihat Samhita, Graha Gocara 1–3 and 47–48, supplies the lunar reference and offerings. No practice is required or scored.

### Pinned overview

The optional ordered list of pins belongs to a chart layout. The editor validates unique choices, including during JSON import. Old layouts have no pins. No additional personal record is stored. While visible, the overview refreshes every minute and on return to the tab. The print command renders just the chosen cards, the current date and the time zone. Shortcuts print as division names with the corresponding Moon stars and Padas. Record and layout names, notes and birth details are excluded.

The current instant selects Vimshottari periods in the configured year convention and the civil day at the chart site. Daily timings use the existing Panchang sunrise settings. Monday’s Rahu Kalam occupies the second eighth of daylight, so 06:00–18:00 gives 07:30–09:00. If a crossing is missing, its dependent window is unavailable. The next geocentric New and Full Moon come from Astronomy Engine’s phase search. The April 2024 checks use the US Naval Observatory’s primary phases, 8 April 18:21 and 23 April 23:49 UT, with two minutes of tolerance. All displayed times use the chart zone.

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

Dasha years can use 360, 365.2422, 365.25 or 365.25636 days. The Purnimanta dark fortnight takes the month following the next new moon. Stationary means less than 0.01 degree per day in either direction for Mars through Saturn. Regional Yoga and Dosha definitions differ. The displayed rules cover selected placements and cancellations.

[Chart positions](../src/astrology/sky.ts) add Uranus, Neptune and Pluto after Ketu by default. They use the same local vectors, zodiac and observer settings as the motion table, with longitude speed sampled five minutes on each side. A display copy cached per sky keeps these three bodies out of the nine-graha calculation inputs. The chart stack projects their full longitudes into each division. Positions, CSV and the position report use the configured house cusps. Changing the first house on a chart only shifts that diagram and its placement list.

Appearance and Positions share a local visibility setting. It has no effect on traditional rulerships, aspects, Karakas, Yogas, Dashas, matching or strength scores. The dedicated ephemeris keeps its full motion table. Separate model comparisons retain only the bodies supplied by each model.

## Longer searches and calendar markers

The timing worker compares moving longitudes for conjunctions, groups station boundaries into retrograde intervals clipped to the search, and checks Saturn's sign every two days from three years before the selected time to 31 years afterwards, within 1900–2100. A return before reaching the opposite sign is marked as re-entry. Phase labels use the birth Moon. Ashtakavarga transit columns read unreduced natal planet and sign points.

[Observances](../src/astrology/observance.ts) flag lunar days touching the local date. These markers do not determine religious fast dates. The southern Samvatsara cycle starts with Chaitra (Prabhava in 1987). Shaka and Vikrama use this same lunar year boundary. Ritu and Ayana use the sidereal solar sign. Pradosh spans the first fifth of night, Nishita the middle fifteenth, Brahma the 48 minutes starting 96 minutes before sunrise. The star-based windows use four of sixty proportional parts, including both Varjyam intervals in Mula.

## Reading a chart and preparing a report

The [rule viewer](../src/features/reading/Rules.tsx) groups the implemented definitions, shows the chart evidence for a selected rule and highlights the planets in the [selected division](yoga-rules.md). A planet exactly on the node axis does not satisfy the strict Kala Sarpa enclosure test. A matching placement describes a traditional condition. It cannot establish an outcome.

[Interpretations](../src/features/reading/interpretations.ts) pair each Yoga rule with a traditional theme and an illustrative challenge. The challenges are modern examples of how a strength can be overused. The seven Dosha checks pair a possible concern with a constructive response. These examples are editorial, separate from the calculated matches. They do not score a Yoga or predict an event.

The matching calculation supplies the planets in the chosen chart that satisfy each Yoga. Multiple qualifying pairs can share a planet. The detail view lists it once, with its sign, whole-sign house, Nakshatra, Pada and any applicable dignity or natal combustion flag. Planetary strength, aspects and periods are context for interpretation. They do not change the displayed rule unless the definition explicitly includes them. Analysis includes unmatched examples for comparison. The optional report includes all matches regardless of the current search.

For a single time, Positions compares the divisional rising signs with the signs one minute before and after the birth. An approximate time uses 15 minutes on either side. For a range, Planets compares 25 evenly spaced samples including the endpoints. It omits Lagna when the time is unknown. These checks can miss short changes between samples.

The [Birth Time Explorer](../src/features/reading/BirthTimes.tsx) uses the full local day for an unknown time, the entered interval for a range and 15 minutes on each side of a recorded time. Both candidates use absolute instants and display local offsets to distinguish repeated hours. The [timeline](../src/astrology/birthTimes.ts) samples D1 and D9 Lagna, Moon sign and Moon Pada each minute in a worker. It narrows detected changes to one second. Faster crossings and reversals can be missed, especially at high latitudes. Candidate charts are illustrative and never replace a birth time. Notes share the existing event list. Selecting a date compares Vimshottari periods at local noon, without scoring candidate times.

[Reports](../src/features/reports/Reports.tsx) uses the working chart. Matching can use the second birth entered in Compare without saving it. Transit reports sample local noon on the chosen date. The browser handles printing and PDF output. The default one-page layout uses D1, D9 and positions. Custom selections, print scaling and browser headers can change pagination. Names, birth details and notes are opt-in. Chart positions, periods and dates can still identify someone.
