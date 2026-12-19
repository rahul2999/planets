# Design

Planets has one static entry point, [index.html](../index.html). Vite builds relative asset paths for hosting under a project subdirectory. Serve the bundle over HTTP. React renders the interface and strict TypeScript checks both the components and the calculation code. The app uses system fonts and draws the wheel with SVG.

## Chart model

[chart.ts](../src/astrology/chart.ts) holds an invented chart and a pure placement function. Longitude is an integer number of arcminutes from 0 through 21599, starting at Aries. Sign indices run from 0 through 11. Dividing longitude by 1800 and taking the integer part gives the sign. The remainder gives degrees and minutes within the sign.

The rising sign fills house 1. Count forward from it, wrapping at twelve signs. The wheel starts the first house at the left and counts counterclockwise. For example, a Sun at 12° 24′ Leo appears in house 4 when Taurus rises.

[Workspace](../src/features/charts/Workspace.tsx) renders one ordered list of cards. The [sample divisions](../src/astrology/divisions.ts) supply fictional examples for the sixteen divisions and the Sun and Moon reference charts. These examples exercise the views independently. They are not derived from one astronomical instant. [Kundli](../src/features/charts/Kundli.tsx), the [wheel and list](../src/features/charts/Wheel.tsx) share each card's selection.

## Local state

[App](../src/app/App.tsx) keeps unsaved details in memory and routes with fixed fragments. [Library](../src/features/library/library.ts) stores records in IndexedDB on explicit save. Only validated version 1 birth inputs enter from JSON. Layouts and the chosen daily city use local storage separately. Storage is scoped to the browser origin. Other pages served on the same origin can access that storage.

[Day](../src/features/panchang/Day.tsx) uses a city time zone or, with permission, device coordinates and the device time zone. An explicit daily city takes precedence. The [local city index](../src/locations/atlas.ts) uses a reduced [GeoNames snapshot](../CITY_DATA.txt). Coverage is incomplete. Enter coordinates and a zone for smaller places or to correct city centres. The index is a separate static JavaScript file of about 848 KB compressed. It loads for city entry, location selection or restoration of an earlier place. A new visitor can see the home page without loading the index. No search query leaves the page.

## Calculation scope

- [Civil time](../src/locations/time.ts) resolves browser time-zone rules for 1900–2100. It round-trips candidate offsets, rejects skipped times and asks which occurrence to use for a repeated time. Historical zone data can vary by browser. Unknown and ranged times use 25 samples. Brief changes can be missed. Approximate times use a 15-minute check on either side of the given time.
- [Sky](../src/astrology/sky.ts) uses bundled Astronomy Engine 2.1.19 for apparent geocentric ecliptic coordinates of date. The sidereal offset advances a J2000 reference with precession and nutation. Lahiri is the default. Raman and KP are approximate alternatives. Rahu uses a mean ascending node or the instantaneous lunar orbital plane. Ketu is opposite. Speed uses a centred one-hour interval. The eastern horizon intersection uses local apparent sidereal time and true obliquity.
- Whole signs start at the rising sign. [Divisions](../src/astrology/varga.ts) use full-precision sidereal longitudes, including unequal D30 parts and sign-relative D60. The Sun and Moon views shift the house origin. The [wheel](../src/features/charts/Wheel.tsx) separates nearby labels while retaining their tick positions.
- [Vimshottari](../src/astrology/timing.ts) starts with the lord of the birth Moon's Nakshatra. Elapsed fraction determines the first balance. Each 365.25-day year contributes to a 120-year cycle. Subperiods start with the parent lord and split in proportion to the nine durations. The end of a period belongs to the next one.
- [Panchang](../src/astrology/calendar.ts) uses the Sun and Moon for Tithi, Nakshatra, Yoga and Karana. Vara starts at local sunrise with civil date fallback at polar locations. Amanta months begin at conjunction. Rise and set assume a sea-level observer. Missing events can occur at high latitudes or across date boundaries.
- [Analysis](../src/astrology/analysis.ts) shows explicit traditional rules, two individual strength components and unreduced Ashtakavarga points. Schools differ on exceptions. Comparison uses the same settings for both charts. Full Shadbala, Ashtakoota and Porutham remain open.

## Interactive tools

- [Chart cards](../src/features/charts/ChartCard.tsx) share one planet selection. Each card keeps its own division, display style and collapsed state. The [layout editor](../src/features/charts/LayoutEditor.tsx) supports dragging and explicit move buttons. The [guide](../src/features/charts/ChartGuide.tsx) is available from every page.
- [Chara Karakas](../src/astrology/indicators.ts) rank by degrees within a sign. The seven-body scheme combines the parental roles. The eight-body scheme counts Rahu backwards. Exact ties are flagged. Arudha Padas project the distance to the classical sign lord from that lord. If the result lands on the source sign or its opposite, use the tenth sign from that result. Tara Bala counts inclusively from the birth Moon's Nakshatra in a repeating nine-star sequence.
- The [transit finder](../src/astrology/transits.ts) runs in a [dedicated worker](../src/workers/transits.ts). It compares positions six hours apart for 31 days and narrows a detected crossing to a one-second interval. This is a search tolerance. Model uncertainty still applies, and brief changes between samples can be missed. Contacts are conjunctions in longitude with a natal planet or Lagna. Stations cover Mars through Saturn in the displayed planet order. Eclipse times are global peaks shown in the chart's time zone.
- [Muhurta search](../src/astrology/windows.ts) intersects planetary hours and Choghadiya windows for seven local dates. Daylight and night are each divided into twelve Horas and eight Choghadiya periods. Filters can remove overlaps with Rahu Kalam, Yamaganda and Gulika. Lunar details refer to the midpoint of the intersection. A date with missing solar events can have fewer windows.
- A current-sky snapshot uses the selected city's local date and time, including which occurrence of a repeated hour corresponds to the instant. Opening a snapshot leaves the unfinished home form intact.

## Measured differences

An offline comparison used an independent Moshier ephemeris and Lahiri reference at 804 synthetic instants, one per quarter from 1900 through 2100. Latitudes ranged from 60° south to 60° north. Maximum absolute differences in arcminutes were as follows.

| Sun | Moon | Mars | Mercury | Jupiter | Venus | Saturn | Mean node | True node | Lagna |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0.11 | 1.17 | 0.17 | 0.20 | 0.16 | 0.34 | 0.22 | 0.003 | 0.73 | 0.12 |

The Moon exceeded the proposed one-arcminute target. This sample gives no bound for other instants, settings, polar latitudes, rise and set, or transition times. Small differences can change signs, divisions and period boundaries. [Reference tests](../tests/unit/astrology/sky.test.ts) keep three fixed comparisons in the local suite.
