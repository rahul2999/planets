# Planetary models

Open Explore → Ephemeris. Loading the Drik chart requests one static 20 MB data file covering the entire date range. No chart details or dates leave the browser. This comparison view does not change the saved chart or other tools.

## Drik Siddhanta

The manual build verifies the DE440s download by SHA-256, selects the required Type 2 Chebyshev records and includes a margin around 1900–2100. Planets evaluates them at an approximation to TDB from TT. Earth and the Moon are reconstructed relative to the Earth–Moon barycentre. Mercury and Venus use their system centres. Mars, Jupiter and Saturn use system barycentres.

Apparent positions include three light-time iterations and first-order annual aberration. Geometric mode skips both. Observer displacement, ecliptic-of-date rotation and zodiac follow the chart. The comparison does not model relativistic light bending, individual satellites or diurnal aberration. Ascendant and lunar nodes are shared with the main chart.

The regression examples use JPL Horizons observer quantity 31, geocentric 500@399, targets 10, 301, 4, 1, 5, 2 and 6 at 12:00 UTC on 1 and 2 January 2000. The one-arcsecond tolerance applies to these examples only. Errors may differ near solar conjunctions, in topocentric mode and at other dates.

Sources include Park et al., The JPL Planetary and Lunar Ephemerides DE440 and DE441 (2021), the NAIF SPK Required Reading chapter on Type 2, and JPL Horizons observer tables. See [data credits](../CITY_DATA.txt).

## Nadyamsa names

Explore → KP & Prasna shows two sets of 150 traditional identifiers. The number is authoritative when simplified Sanskrit spellings coincide. Movable signs start at 1 and count forward, fixed signs start at 150 and count backward, and dual signs start at 76 and wrap to 1 after 150. Apply the same lookup to uniform twelve-arcminute parts and unequal parts.

The ordinal associations were checked against Table 1 of R. Santhanam's Deva Keralam, volume I, pp. ix–xiii, and the comparison with C. G. Rajan in Guru Nadi, part 2, pp. 350–353. Planets uses simplified spellings of the historical names. Differences in transliteration and alternative readings remain. A slash within a name marks a variant.

## Rasi Dasha conventions

Open Explore → Rasi Dashas → Inspect or change strengths. Rank signs or planets by tapping strongest first. An explicit co-lord or axis overrides the ranking. Remaining comparisons use the automatic factors shown in the table. Planet choices apply to co-lords and Jaimini candidates. Sign priorities also resolve trines and quadrants. An explicit first sign or direction takes precedence over an automatic choice where that system offers it. Reset clears the rankings and overrides.

The tests compare the Narayana orders and the first three durations in example 66 with P. V. R. Narasimha Rao, Vedic Astrology, chapters 15 and 18. Table 40 supplies checks for regular, Saturn and Ketu progressions. Sudasa uses consecutive groups of quadrants with the Taurus reversal when Ketu intervenes. The two Chara options use the ninth from the seed for direction. The K. N. Rao option omits the exaltation and debilitation year adjustment. These are selected conventions. The suite checks sequence and interval properties across the remaining systems, not independent published dates for every school.

## Divisional variants

In Explore → Divisions choose a division and tap a method. The standard positions follow the worked examples in chapter 6 of P. V. R. Narasimha Rao's Vedic Astrology. In example 15, the third D8 part of Gemini is Libra by the stated rule and intermediate calculation. The last sentence inconsistently calls it Leo. Planets uses Libra. The Kashinatha tests use the two positions in the author's Hora article. The Somanatha D3 test checks all 36 entries against the sign sequence described in Sanjay Rath's Somanāth Drekkāṇa lesson.

The other methods are identified by their operations. They are not assigned to an unspecified school. A second, independently counted example in the tests uses Taurus 17°30′ for every menu entry. For example, D9 takes this point to Gemini 7°30′. Subdividing that result by D12 gives Virgo 0°. Dividing first by D12 gives Sagittarius 0°, then Aries 0° under D9. High divisions amplify small input errors.

## Personal returns and periods

In a timed chart, open Timing → Returns. The table follows the chart's zodiac, position settings, time zone and node mode. It tracks cumulative longitude from birth, excluding immediate retrograde recrossings of the natal position before the first full cycle. Near a target, the search samples six-hour intervals, splits at changes of direction and bisects the crossing. It lists multiple passes under one cycle number. Very shallow stationary contacts and changes of birth time or ephemeris can shift, create or remove a pass. The displayed seconds are calculated estimates.

Each row pairs the most recent sign entry with the exact degree crossing. For each pass, the entry search works backwards from that crossing using the same positions, zodiac and node setting. It samples every six hours near a sign boundary and every two days farther away, then narrows the boundary by bisection. A very brief excursion between samples may be missed. Retrograde motion can bring a planet into the same sign more than once. Both dates use the selected transit clock and can fall in different years. Tapping the row still opens the degree crossing.

A full return means a complete 360° circuit to the natal longitude. The node axis moves mainly backwards. A half circuit swaps Rahu and Ketu. Both nodes cross together and share one row. A reversal is distinct from a return. The age is the number of completed birthdays in the chart's local calendar. February 29 birthdays advance on March 1 in non-leap years.

These degree markers are separate from classical Gochara and Sade Sati. The selected Saturn and Jupiter rows count whole signs from the natal Moon and report Vedha using Mantreswara's Phaladipika, chapter 26. The major and subperiod lords follow the Moon's Nakshatra balance and the 120-year Vimshottari sequence in Brihat Parashara Hora Shastra, chapter 46. No classical prediction is implied by an exact-degree crossing. The table stops after 120 configured Dasha years or at the end of 2100.

Tests use a synthetic J2000 chart and compare the change in longitude after subtracting precession with independent JPL Horizons observations for one Jupiter pass and three Saturn passes in 2011, 2028 and 2029. These are checks on the crossing geometry, not guarantees about an event or its timing.

## Surya Siddhanta and generalized Makaranda

Open Explore → Ephemeris → Surya Siddhanta · Makaranda. This experimental D1 comparison uses a traditional sidereal frame and mean nodes. The displayed Ascendant comes from the original chart for orientation. Only the planetary longitudes and their motion are replaced.

The elapsed day count starts at Julian day 588465.5 adjusted for the Ujjain meridian, taken here as 75°46′ east. Revolution counts, apsidal motion and epicycle sizes follow Surya Siddhanta I.29–44 and II.34–38. The Moon's apogee starts at 90° and its ascending node at 180°. The slow apsides use 1,955,880,000 elapsed years at the Kali epoch.

The three-step procedure follows the Makarandasārini chapter in *History and Development of Mathematics in India*, pp. 118–122. Planets reconstructs one-degree correction entries from the epicycle peripheries, rounds to arcminutes and interpolates. It uses the mean Sun for the mean positions of Mercury and Venus and as the fast reference for the exterior planets. A half Shighra correction sets the Manda argument. Apply Manda to the original mean position and Shighra to that result. Only the Manda correction applies to the luminaries.

### Choosing a correction

**Epicycles** keeps the original reconstruction. **Tables** replaces the Manda equation for Mars through Saturn with [sampled corrections](../src/astrology/manda.ts) from the 1923 *Makarandasārini* (folios 15–19). The entries are arcminutes at 10° intervals. The second quadrant is tabulated separately. A four-point cubic gives intermediate one-degree values, rounded to minutes and then linearly interpolated. Odd reflection supplies the other half of the circle. This is an interpolation choice in Planets. Solar and lunar corrections retain the epicycle formula with one-degree values rounded to seconds in Tables mode. Both modes retain the same mean positions and Shighra computation.

Compare the first quadrant with table 4 in Venugopal, Rupa, Uma and Balachandra Rao, *The Equation of the Conjunction (Śīghraphala) of the Planets in Classical Indian Astronomy*, pp. 642–644. For Jupiter at 50°, the older table gives 3°49′ (229′), while the paper gives 209′. The unclear Mercury cell at 120° is estimated at 3°58′ from the adjacent entries. Printed values and reconstructed intermediates can differ.

| Ujjain midnight | Kali days | Published Mars | Epicycles minus printed | Tables minus printed |
| --- | ---: | ---: | ---: | ---: |
| 15 May 1612 | 1,721,500 | 334°49′34″ | −5.65′ | +0.24′ |
| 14 November 2013 | 1,868,145 | 142°02′24″ | −1.02′ | −8.23′ |

The 1612 example appears on pp. 121–122 of *History and Development of Mathematics in India*. Using its printed mean angles and 130° apogee directly brings the Tables difference below 5″. The displayed comparison starts from the day count and calculates all the angles. The 2013 example is in Venugopal et al., sections 3.1–3.2. The final longitude uses the printed result, even where intermediate arithmetic differs. These checks do not establish a ranking of the two methods. The tests also check the 10 May 2017 day count. No local almanac constants or regional corrections are assumed.

### Bija and regional Panchangas

In **Explore → Ephemeris → Surya Siddhanta · Makaranda**, the mean motion buttons affect the traditional comparison only. Bija changes the revolution counts before applying Manda and Shighra. Each selection also recomputes motion, Tithi, Nakshatra, Yoga and Karana. The next ending of each part is located to a one-second interval and displayed in the chart's time zone. The numerical search tolerance is separate from the accuracy of the model.

- **Original** keeps the uncorrected counts. The traditional chart opens with this option and Epicycles.
- **Burgess** applies the corrections in the note to Surya Siddhanta I.34, p. 164. Over 4,320,000 years the changes are −4 for the lunar apogee, +4 for the magnitude of retrograde node motion, −16 for Mercury, −12 for Venus, −8 for Jupiter and +12 for Saturn. Mercury and Venus use their fast points. Sun, Moon and Mars mean counts stay unchanged.
- **Mercury +16** isolates the opposite sign for Mercury in Vinay Jha's *Beeja Correction (Samskaara)*, using the worked 17,937,076 count. All other settings follow the Burgess option. This comparison omits later epoch adjustments and does not claim to reproduce a particular publisher's entire method.

The [tests](../tests/unit/astrology/traditional-calendar.test.ts) compare the uncorrected mean elements with the India Meteorological Department, Positional Astronomy Centre, *Rashtriya Panchang*, Bija corrections, 22 March 2026 at 05:30 IST. All ten entries, including the two perigees, two inner fast points and Rahu, are within 3″ on that date. The check uses the first column of elements, before modern adjustments.

Open **Compare printed Panchangas** for [dated comparisons](../src/astrology/panchangaChecks.ts). The values below are observations about the selected examples.

| Source | Checked entries | Reading convention |
| --- | --- | --- |
| Mithila, Darbhanga University Panchang, Magha Shukla 2025, reproduced in *Pragya Panchang*, Ishtakala lesson | Sun, Mars, Mercury, Jupiter, Venus, Saturn and Ketu on 30 January. A second row on 1 February is tested separately. Tithi and Nakshatra end times on 30 and 31 January and 5 February. Yoga and Karana endings on 30 January and 5 February. | Mishramana is midnight ending the printed day. The first row has sunrise at 06:37 plus 43 ghatis and 28 palas, approximately 24:00 IST. The printed sign number starts at zero. |
| Maithili Panchang, Urvashi Prakashan, Patna, 2026–27, pp. 6 and 9 | Tithi and Nakshatra end times on 30 and 31 July and 12 September | Use the printed sunrise and clock in IST. For Nakshatra add 24 minutes per ghati and 24 seconds per pala. This is a separate regional publication. |

With Tables and Mercury +16 the seven positions on 30 January differ by less than 5′ each. All 16 events have the expected names. Their calculated endings are about 1 to 22 minutes earlier than printed. Printed rounding, transcription, local conventions and the reconstructed model limit the comparison. No per-date or regional offset is fitted.

### Aaditya day labels

Choose **Compare printed Panchangas → Editions**. The front cover of *Shri Aditya Panchangam*, Vikram Samvat 2083 (Varanasi, editor Parasnath Ojha, calculator Vinay Jha), has four dated notices in the lower right. The dates, weekdays and Tithis come from the Guru and Shukra lines. Their event clocks cannot serve as Tithi endings.

For the comparison, use the Hindu day label at local sunrise, as in the Positional Astronomy Centre’s *Rashtriya Panchanga*, Explanations. The sunrise times and Tithi endings are separate observations from the *Shri Suryasiddhantiya Sthaniya Panchanga*, Kashi selection, credited to Vinay Jha. Read the Indian local 24-hour clock as IST. The cover alone does not establish the time standard of the interior tables. No claim is made about matching the printed planetary rising or setting calculations.

| Gregorian date | Cover label | Kashi sunrise | Kashi Tithi end | Tables with Mercury +16 minus Kashi |
| --- | --- | --- | --- | --- |
| 15 July 2026 | Shukla Pratipada | 05:18 | 13:33 | −7.0 min |
| 10 August 2026 | Krishna Dwadashi | 05:30 | 05:59 | −7.9 min |
| 13 October 2026 | Shukla Tritiya | 05:56 | 21:49 | +15.8 min |
| 28 October 2026 | Krishna Tritiya | 06:05 | 03:57 on 29 October | Different Tithi at sunrise |

The [independent check](../tests/unit/astrology/aaditya.test.ts) converts the Kashi sunrise Sun and Moon positions to integer arcseconds. Subtract Sun from Moon, reduce to a full circle, then count completed 12° arcs from zero. On 28 October, 33°50′01″ minus 189°49′02″ wraps to 204°00′59″, just inside Krishna Tritiya. Both Manda methods with all three Bija settings still give Krishna Dwitiya at 06:05. A timing residual would compare different events, so it stays blank. No correction has been fitted to these dates.

### Regional evidence

In **Editions**, choosing a title locates its city. Only the Aaditya cover supplies printed labels among these seven. Vinay Jha’s *Profile of Vinay Jha*, section “Almanac-maker”, identifies the publications and their editors or locations. It supplies no daily entries. The six city tables below are from the separate online *Shri Suryasiddhantiya Sthaniya Panchanga*, credited to the same compiler. They do not establish that the respective print editions use identical rules, sunrise times or corrections.

| Print title | Identifying detail | Available comparison | Missing print evidence |
| --- | --- | --- | --- |
| Aadityavaahini | Govardhana Math, Jagannath Puri | Jagannath Puri daily table | Dated almanac page and time legend. The monthly magazine listing does not establish a Panchanga entry. |
| Aaditya | Parasnath Ojha, Varanasi | Four [cover labels](#aaditya-day-labels) and the separate Kashi table | Interior page with time legend and endings |
| Sanskrit Academy | Bihar Rajya Sanskrit Academy, Patna | Patna daily table | Academy issue and legend. The existing Urvashi example belongs to a different publisher. |
| Surya | Murari Vajpeyi, Raipur, Chhattisgarh | Raipur daily table | Raipur issue and legend. Same-title calendars from Nepal are excluded. |
| Prayaagraaja | Girija Shankar Shastri, Allahabad | Prayagraj daily table | Dated issue and legend |
| Parmaartha | Mainpuri, Uttar Pradesh | Independent sunrise only | Dated issue and legend. Mainpuri is absent from the six-city source. |
| Paaraankusha | Gaya, Bihar | Gaya daily table | Dated issue and legend |

#### Reproduce the city checks

Select India and the named location in the daily calendar. Read the sunrise, Tithi, Nakshatra, Yoga, first Karana and the Sun and Moon under sunrise positions. The source uses 24-hour local time and sunrise days. For these Indian locations use IST (UTC+05:30), keeping the Gregorian date and rolling night endings past midnight. On 10 August, Dwadashi ends at 05:59. A second Tithi also ends before the next sunrise. Only the first is in force at the reference sunrise. The [observations](../src/astrology/regionalPanchangas.ts) preserve the one-minute differences in the July Tithi and Karana and the August Yoga.

| 2026 sunrise IST | 15 July | 10 August | 25 December |
| --- | --- | --- | --- |
| Jagannath Puri | 05:18 | 05:27 | 06:23 |
| Kashi | 05:18 | 05:30 | 06:46 |
| Patna | 05:09 | 05:21 | 06:38 |
| Raipur | 05:32 | 05:41 | 06:43 |
| Prayagraj | 05:22 | 05:34 | 06:51 |
| Gaya | 05:11 | 05:23 | 06:37 |

The [regression tests](../tests/unit/astrology/regional-panchangas.test.ts) reconstruct all four names from the source positions and compare them with Planets. With Tables and Mercury +16 the names agree on all 18 city-days. For the 72 ending comparisons the model is 1.1 to 8.0 minutes early. Absolute position differences are below 0.25′ for the Sun and 5′ for the Moon. These are observations on three dates, with many shared events across cities. They overlap two Kashi dates above. They are neither independent samples nor accuracy guarantees for other dates.

Mainpuri uses the July, August and December 2026 *Time and Date* sunrise tables (local Gregorian dates, refraction included). The reference times are 05:28, 05:42 and 07:00 IST. The app’s apparent upper-limb calculation at 27.23° N, 79.02° E differs by about +0.9, +0.4 and +1.0 minutes respectively. Only sunrise is checked. The four Panchanga entries are computed at those reference times without borrowing observations from another city.

To verify an edition, retain its title or imprint, year, dated page, column key and time convention. Establish the clock origin, handling of midnight, and whether a time marks sunrise, an ending or another event before using the local checker. Keep the transcription independent of the model result.

### Check a printed entry

In **Compare printed Panchangas**, choose a tab and copy the values from a single dated page. **Use Darbhanga … example** fills in a sample for the selected part or for Mercury. The form uses Gregorian dates from 1900 to 2100 and fixed Indian Standard Time (UTC+05:30). Confirm that the page uses this convention before comparing.

- **End time** compares the Tithi, Nakshatra, Yoga or Karana at the printed sunrise. Use **Next day** for an ending past midnight. On the 5 February 2025 page, Shukla Ashtami ends at 02:48 on 6 February. The table shows a day offset of +1. For ghati and pala, start at the printed sunrise. On the same page Vishti ends 23 ghatis and 29 palas after 06:33, or 15:56:36 IST. The difference is in minutes. An event with a different name is flagged and has no numerical difference.
- **Position** accepts the sign and the degrees, minutes and seconds within that sign. Choose the sign by name if the book starts its count at one. **End of day** uses midnight starting the following date. **IST clock** uses the time on the date entered. The difference is the shortest signed arc in arcminutes, including across 0° Aries.

Each row subtracts the printed value from the calculated one. The form compares the applicable corrections without changing the active chart. Mercury +16 and Burgess differ only for Mercury. The nodes have no Manda correction. The Sun and Mars are unaffected by these Bija choices.

**Export check as JSON** includes the entered values, optional edition and page, time convention and comparison table. It omits the open birth chart. Keep the dated source page and its time legend with the check. The file records an observation for review and is separate from a restorable birth chart. Local entries do not change the built-in evidence.
