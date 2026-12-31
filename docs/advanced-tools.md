# Advanced calculation tools

Open a calculated chart and choose **Explore**. Changing a calculation here leaves the saved birth record alone. Sky snapshots use the instant of capture and the observing location.

## Divisions

The chart stack, reports and position matrix offer 23 named divisions. Explore adds alternate mappings, an optional second division applied to the first longitude, and equal parts from 1 through 300. For non-cyclic maps the base is Aries or the original sign. The offset sequence repeats by parity, modality or element. For example a D7 from the natal sign with offsets 1/7 starts Taurus at Scorpio. The numbers are inclusive.

D5 uses five equal segments in D30 sign order. D6 counts from Aries or Libra. D8 starts at Aries, Sagittarius or Leo by modality. D11 counts backwards from Aries to find the first sign, then forwards. D81, D108 and D144 apply D9 then D9, D9 then D12, and D12 then D12. The alternate D108 reverses the order. The method selector describes each alternative. The counts of variations are represented by explicit mappings. An unnamed variant need not coincide with another school's choice.

In this view, studying a division uses its positions for the existing Yoga rules, Ashtakavarga contributions, reductions and Pindas. The combustion check uses actual natal separation. Arudhas can use natal or divided ruler positions with rising, lunar and solar references. Different schools treat chart strength and applicability differently.

## Scope to verify

See the [feature roadmap](feature-roadmap.md) for current coverage and the [model notes](models.md) for checked examples. Explore includes the JPL chart comparison, Rajan and Santhanam Nadyamsa names and both Vyatipata formulas. Country files are optional.

## House references and KP

Chart settings apply to the position table, report, CSV and KP. Sripati uses the quadrant trisectors as centers, Porphyry as starts. Equal houses default to centers. Nine Padas aligns to the containing quarter of a Nakshatra. When switching to a solar or lunar reference, the quadrant widths are preserved and the first point is rotated to the chosen longitude. Whole signs always start at the sign boundary. Axial rotation uses the equatorial grid, whose first point can differ from the ascendant. Unordered or undefined cusps are withheld. A check of eight systems used 216 combinations of meridian angle and latitude from 60° south to 60° north. The maximum cusp difference at common obliquity was below 0.000001°.

KP uses the selected anchor of each house. Vimshottari proportions subdivide each star recursively. The 249 intervals split the 243 first-level subs at sign boundaries. Comparisons require the same physical interval. Prasna uses the midpoint of a selected interval. Choose 108 equal Navamshas, 249 KP intervals, or 1,800 intervals made from 150 parts per sign. Unequal Nadi parts use the union of the sixteen grids. The numeric Nadi ordinals do not supply the two historical lists of names.

## Observation settings and monthly tables

Topocentric positions subtract a sea-level observer in the Earth equatorial frame. Geometric positions use simultaneous heliocentric vectors and the geometric Moon. Apparent positions use the existing light-time and aberration conventions. The node axis stays geocentric. Fagan-Bradley and Usha-Shashi use J2000 offsets of 24.740300° and 20.057541° with the same precession and nutation convention as the other fixed epochs. Deva-datta uses the Giri convention recorded by K. Chandra Hari in the Devadatta section of his discussion of ayanamsa and independently discussed in 2002. It subtracts 22′37″ from the Lahiri offset. The older approximation keeps its rounded J2000 origin of 23°39′ for saved charts. A different convention can be entered in Custom. Tropical has zero offset. Sunrise choices use the apparent upper limb, geometric center, or a geometric upper limb with a fixed 16 arcminute radius. Phase searches for the month name and eclipse searches retain their astronomical definitions.

Open a daily Panchang or choose Explore → Ephemeris. The monthly tables use the site's civil time zone. Exact transits refine changes bracketed three hours apart, including directed partial aspects. A short reversal can fall between samples. The filter applies to CSV downloads. The motion table uses centered differences five minutes on either side of the chart time.

## Returns and event charts

Choose **Explore → Events** and set a local date and time. The first occurrence of a repeated time is used. Select either neighbouring event to inspect the sky, a division or sunrise for its local date. The chart time itself anchors solar progression (30° divided by N) and life cycles (UTC calendar years). The date range remains 1900–2100. The worker searches bounded intervals and can miss short reversals.

Tajaka intervals split a full solar revolution into successive twelfths. Mean mode uses 365.25636 days. Tithi, Yoga and Nakshatra returns repeat the natal difference, sum or Moon longitude. Annual returns require the same solar sign. Daily Tithi returns advance by 12°. A new year uses the new Moon with the Sun in Pisces, an annual full Moon uses the Sun in Aries, and the financial year begins on April 1. These are selected conventions.

Expand a period under Timing through Deha and choose **Period start chart**. Open **Compressed Vimshottari** on an event chart to choose another planetary or sign system. Patyayini has its own section. The 17 planetary schedules, 23 sign schedules and Patyayini can use the interval from a selected event to the next occurrence. **Swearing-in** uses the open chart time and a term in days or years. A year uses the chart’s fixed day count.

**Browse** shows the full schedule. Select a lord or sign for subdivisions. Select a start time to jump to the sky, division, positions and Panchang at that boundary. **Back to periods** returns to the same row. **Find by time** looks up all six levels at once. Enter a local date, time and IANA zone. The lookup distinguishes the first and second occurrence of a repeated time. Switch systems to compare the same instant. All ranges include the start and exclude the end.

The calculation uses event placements, the system’s standard division and automatic strengths. For star-based systems and Kalachakra, the Moon or Lagna can be taken at birth, at the event or by progression. Choosing sunrise changes the reference positions while preserving the original interval. A partly elapsed opening period keeps its balance. Any elapsed portion wraps to the end of the cycle. The opening entry chart shows the first instant inside the selected interval. Very short subdivisions can fall below clock precision. Millisecond display helps distinguish close times and does not indicate astronomical accuracy.

## Special points

Explore → Special points uses the Sun at day start for Bhava, Hora, Ghati and Vighati Lagna, advancing one sign per 120, 60, 24 and 2 minutes respectively. Pranapada adds two degrees per Vighati and a modality offset to the birth Sun. Indu uses the ninth lords from Lagna and Moon. Bhrigu Bindu bisects the forward arc from Rahu to the Moon. The Upagraha chain starts at Sun plus 133°20′ and takes Vyatipata as the reflection of Dhuma. The alternative in *Doctrines of Suka Nadi Retold*, preliminary matter, adds 53°20′ to Dhuma. Both methods place Parivesha opposite Vyatipata. The alternative subtracts 53°20′ from Parivesha for Indrachapa. Both put Upaketu 30° behind the Sun. The published example at 20° Aries agrees under both conventions, so the tests also distinguish them at 0° Aries.

Daylight and night each have eight time portions starting with the weekday lord and the fifth from it respectively. Fixed clocks use 06:00 and 18:00. Saturn and the unruled portion are selectable independently for Gulika and Mandi. Solar-dependent values are withheld without a usable day. Special Tithis multiply the Moon–Sun separation by the house number. The 22nd Drekkana and 64th Navamsha use the point 210° ahead, then apply the selected mapping.

## Dasha options

Explore → Dashas keeps the standard Timing view intact. The selected star and its fractional progress set the first period and its balance. Kshema, Utpanna and Adhana offset the Moon by three, four and eighteen stars. Ashtottari and Shashtihayani use 28 stars with Abhijit, weighting each star in a group equally. The other systems use 27 stars. Each subperiod starts the sequence from its parent and uses proportional shares. Tribhagi repeats a third-length cycle three times. Applicability notes describe the selection rules. They do not suppress alternatives.

Solar years use 360° of Sun motion, and lunar years use 4,320° of Moon–Sun elongation. Fixed-day years use the chart profile. The term option rescales the entire nominal cycle from birth, including fractional first and last periods. The table shows full periods at the edges. Times far outside the tested date range are extrapolations. Use an IANA time zone for an event. The two transit columns count from the signs of the natal major and minor period lords.

In **Dashas** or **Rasi Dashas**, open **Track transits through a period**. Choose the major or minor period, a planet and optionally one house. Each row is a continuous visit within that period. A retrograde return produces another row. The reference is the period sign for sign systems and the natal sign of the lord for planetary systems. Compressed lookups use the corresponding event chart. Patyayini uses the event Lagna when it leads.

The local worker samples Jupiter, Saturn, Rahu or Ketu daily, then every two hours within a degree of a boundary. It refines bracketed changes by bisection. Very brief reversals can be missed. Times are clipped to 1900–2100 UTC and displayed in the lookup zone.

## Gochar and sign boundaries

The calendar compares positions at local noon with an independently selected birth division. Each eighth of a sign has a Kakshya ruler in Saturn, Jupiter, Mars, Sun, Venus, Mercury, Moon, Lagna order. A point requires its contribution to the selected natal BAV. Vedha counts blockers from the natal Moon with the Sun–Saturn and Moon–Mercury exceptions. Murthi uses the transiting Moon relative to the natal Moon at the most recent D1 ingress. Star aspects and Latta use 27 stars. Special stars include Abhijit.

Under Divisions, expand **Time to change sign** to calculate adjacent boundaries of the displayed mapping. Searches stop at the supported dates or 12,000 steps. The reported times are numerical estimates and may miss brief changes.

## Strengths and learning aids

Choose a classical planet and division. The learning chart shows whole-sign placements, full planetary and sign aspects, and four pairs of Argala positions, without deciding their cancellation. Relationship colors read from the selected planet to each other planet. Pachakadi requires both the specified planet and the relative house. The MKS table uses 4 and 7 for Mercury, 6 for Venus, 9 for Rahu and 4 for Ketu.

The four Vimsopaka schemes use own-sign points of 20 and relation points of 5, 7, 10, 15 and 18. The default uses D1 compound relationships. The alternate source recalculates those relationships in each division. Vaiseshikamsa counts own, exalted and root placements before any afflictions. The separate Dwadasa balance uses Tajaka friends in 3, 5, 9 and 11 and enemies in angles in each division. D60 uses Kulanta at 41 and Vamshakshaya at 42. D30 follows the five unequal intervals.

Sayanadi uses the one-based star, planet and part within the sign, then adds the Moon star, elapsed whole 24-minute ghatis and Lagna number. It requires a local sunrise. Age stays in D1. Mood lists the dignity or relationship state plus concurrent malefic and solar conditions. The nodes have no classical friendship scores here.

## Sahams and event periods

Open **Special points → Tajaka Sahams** or expand the same table on an event chart. It uses the local solar day, equal houses at the exact rising degree and classical rulers. For A − B + C, add 30° if C lies outside the forward arc from B through A, including both endpoints. Day and night formulas are shown in resolved form, including fixed formulas and the Mars-rising exception. In Events, choose **Target longitude** and a natal Saham. Signed degrees and arcminutes add independently.

Each event interval ends at its own following occurrence. The initial progression count estimates whole sidereal years since birth, allowing a small tolerance at returns. Edit the count to advance the natal Moon by stars or Lagna by signs. Patyayini sorts the seven planets and Lagna by degrees within the sign. Gaps measured from zero determine proportional periods, skipping ties. Subperiods start with the parent lord and repeat the same shares through Deha.

## Rasi Dashas

**Explore → Rasi Dashas** shows the active six levels at an event time. The transit columns count D1 houses from the major and minor signs. Birth is the first selectable event. A partial period can have an entry chart before birth. The year measure follows the birth chart's fixed year length, solar motion or 360 Tithis. The event zone controls the dates shown in the tables. Entry charts use the birthplace zone.

- Kalachakra uses two 24-sign wheels. The Moon's quarter determines nine initial signs and its fractional progress sets the remaining balance. The nine displayed periods continue across quarter boundaries. Subperiods start at the current wheel index and use the next nine weighted signs.
- Narayana chooses the stronger end of the Lagna axis. For D-N other than D1, the natal ruler of house N, reduced to 1–12, supplies the reference by its placement in that division. Saturn gives direct sign order and Ketu reverses the usual direction. The second cycle complements the first to twelve years per sign.
- Lagnaamsaka runs D1 Narayana from the selected division’s Lagna. Padanaathaamsa compares the two ends of the axis of the natal Arudha lord in the selected division, comparing both co-lords’ signs first where needed. Both default to D9.
- Paryaaya uses the Nth house in D-N as its reference. Movable, fixed and dual references suggest Ubhaya, Sthira and Chara respectively. Compare all three on any division. Take the strongest quadrant, axis end or trine respectively, then travel in groups of four, two or three in odd-footed or even-footed order. Period lengths and the complementary cycle follow Narayana.
- Sthira starts with Brahma’s sign, using the seven-body scheme. Movable, fixed and dual signs last seven, eight and nine years. The six-year Brahma variant starts opposite Brahma if the occupied sign is even. Navamsa runs for nine years per sign, using the eighth, sixth or seventh facing sign for even movable, fixed or dual Lagna respectively.
- The Rudramsa Mandooka study uses D11, the stronger end of the eleventh-house axis, Sthira lengths and two-sign jumps. After six jumps the adjacent sign begins the other set. This is a study convention. Varnada compares Lagna and Hora Lagna, follows the parity of Lagna and counts inclusively to each house’s Varnada by sign parity. When sunrise is unavailable a labelled 06:00 mean solar clock supplies Hora Lagna.
- Strength compares occupancy, support from Mercury, Jupiter and the ruler, exaltation, a change of parity, modality and advancement. The two co-ruler comparisons exclude a solitary co-ruler in its own sign. Sign pairs and co-rulers can be overridden. A manual starting sign takes priority.
- The two Chara choices begin at Lagna and use the ninth sign to set direction. The Parasara option adjusts lengths for exaltation and debilitation. The K.N. Rao option skips those adjustments. Both count subperiods from the neighboring sign through the parent sign. These are selected conventions.
- Kendradi uses angular, following and preceding groups, from the stronger end of the Lagna or eight-karaka Atmakaraka axis. Sudasa uses the Sree Lagna fraction. Drig uses aspects of the ninth, tenth and eleventh, with a reverse option for dual signs.
- Trikona selects the strongest Lagna trine. Yogardha averages variable and fixed spans. Shoola uses the selected house axis and Niryaana Shoola the second and eighth. Both use seven, eight or nine years by modality. The calculations describe periods only.
- Sudarsana Chakra cycles through twelve houses from the selected reference, defaulting to solar years. The table shows ten cycles.

Sign subperiods have equal shares except in Kalachakra. Narayana and its two alternative seeds, Paryaaya, Kendradi, Sudasa and Drig start them from the ruler of the stronger end of the period axis. Trikona, Yogardha and Shoola start with the period sign and follow parity. Sthira, Brahma, Navamsa and Mandooka use sign parity from the parent sign. Varnada keeps its major direction. Deeper levels repeat the chosen rule as a study convention.

## Chakras

Choose the birth moment, local noon on another date, or a solar return. Year 1 starts at birth. Later years use an apparent or geometric solar return following the chart settings. The diagrams are schematic. The tables give full labels.

- Sudarsana reads houses from Lagna, Moon and Sun. Sarvatobhadra highlights the selected star's row, column and diagonals. These are geometric lines without a motion-based choice of Vedha.
- The star diagrams include Abhijit. Kalachakra begins with the Sun for natal charts and Lagna for annual charts. The Kota or Durga diagram starts with the natal Moon and follows four groups of seven through the fort. Any star can be selected manually.
- Surya and Chandra Kalanala use the selected time's Sun and Moon respectively. Shoola counts from the Sun and marks prongs at 9, 15 and 21. The shapes show one numbering convention. No health or life predictions are inferred.
- Tripataki starts at the annual Lagna and counts inclusively from each planet's natal sign. The Moon uses a nine-year cycle, Mars and the nodes six, and the others four. The nodes count backwards.

## Planet projections and Jaimini roles

In **Analysis**, Graha Arudhas project from the planet through each owned sign using the same axis correction as house Arudhas. The Rasi strength comparison selects the first projection. Rahu uses Aquarius and Ketu uses Scorpio. **Divisions → Arudhas** also shows these projections for the chosen ruler positions. The Moon and Sun columns refer to the selected division.

Jaimini roles follow the seven or eight Karaka setting. The implementation uses the chart’s sign strength comparison and co-lords, breaking same-sign ties by advancement. Brahma candidates rule houses six, eight or twelve from the stronger of Lagna and the opposite sign and occupy odd signs in houses seven through twelve from that reference. If none qualify, compare the lord and occupants of the eighth from Atmakaraka. Substitute Mars, Mercury or Jupiter for Saturn, Rahu or Ketu respectively. Rudra compares the second and eighth lords. Maheswara uses the eighth lord from Atmakaraka, comparing the twelfth lord too when the eighth lord is exalted or at home. Venus takes precedence when a node is in that first or eighth sign. This is one reading of the Jaimini rules. The app makes no predictions of lifespan.

## Special degrees

Search **Tools** for **Mrityu Bhaga**. The nine grahas use one-degree windows, including the lower boundary only. Place the tabulated value at either edge or the centre. The Moon row can use Phala Deepika chapter 13, Saravali chapter 10 or Jataka Parijata chapter 1. The separate lunar Pushkara check uses the numbered degree convention of Jataka Parijata 1.58. For example the 21st degree spans 20° up to 21°. Drekkana images are attributes of the three successive 10° sectors in each birth sign, independent of the chosen D3 mapping. Each row can contain more than one attribute.

## More planetary periods

Search **Tools** for a period by name. An exact name comes first within a group, and a descriptive match still appears. The **Dashas** selector includes the following study conventions. The interpretations of these systems vary, especially the initial balance and deeper subdivisions.

- Tithi Ashtottari and Tithi Yogini start with the Kalachakra lunar-day lord in each fortnight, with Saturn for the full Moon and Rahu for the new Moon. The elapsed fraction comes from progress across the 12° arc. Tithi Yogini uses the same starting convention with Yogini weights. Both can use Tribhagi.
- Tara groups planets by angles, following and preceding houses from Lagna, ordered within each group by sign strength then progress. The first planet’s star fraction offsets the opening Vimshottari length.
- Moola compares the chosen references by sign strength. Count forward from each placement to the root sign, using Aquarius and Scorpio for the nodes. Subtract this distance in signs from the Vimshottari length, adjusting by one for exaltation or debility outside the root sign. Use the magnitude, and the full weight for zero. The second pass completes each planet’s original weight.
- Atmakaraka Kendradi Graha groups by the eight-body Atmakaraka’s sign. Count Chara years with the larger count for planets ruling two signs. For all three grouped systems the reference sign’s parity orders the house groups, with Saturn giving forward order and Ketu reverse. Subperiods repeat the weighted sequence starting with their parent.
- Rasi-Bhukta Vimshottari uses the natal sign of the major lord as the first of twelve equal sign periods. Each deeper level starts with its parent sign. Period labels and transit houses follow the change from planets to signs.

## Historical charts

Choose **Home → Optional details → Julian and historical dates** or search Tools for **Historical chart**. From Home the tool starts at noon UT on 1 January 2000 with the selected coordinates if available. From Tools it starts at the open chart’s instant, coordinates and calculation settings. Choose either calendar for the entire range, including before its historical introduction. Switching calendars reinterprets the typed fields. The alternate calendar date appears alongside the Julian day number.

The year range is 1–5400 in each era, with 1 BCE immediately preceding 1 CE. Use UT, local mean solar time (four minutes per degree east), or a fixed offset in minutes east of UT, negative for west. No historical time zone is guessed. Planetary positions, Earth rotation and precession are extrapolated far beyond the modern range. Conversion tests cover both calendars, the Julian day epoch, the calendar reform and the absence of year zero. Checking for finite positions at the range limits does not establish their astronomical accuracy.

Explore any named division and choose the first house separately. The historical view is temporary. The standard birth form, saved records, reports and event searches retain their existing date limits.

## Nakshatras in the chart stack

Each division uses its projected longitude before rounding to minutes, including for the ascendant. The Moon and Sun reference charts use those bodies as their initial anchor. Changing the first house only changes the reading order. D1 still supplies the birth star for timing and compatibility.

Tap the star pair to open the 27-star map. In this convention count the occupied star as one. Sun and Moon reach 14 and 15, Mars 1, 3, 7, 8 and 15, Mercury and Venus 1 and 15, Jupiter 10, 15 and 19, Saturn 3, 5, 15 and 19. The nodes have Latta positions but no aspects in this scheme. The map names the senders for each receiving star. Explore → Special points shows the targets from each planet. The 28-star special Tara list is separate.

## Daily Kala Chakra

In **Panchang → Daily timeline**, select **Kala Chakra** to inspect individual periods or add their boundaries to the timeline. Divide sunrise to sunset into eight equal periods and sunset to the next sunrise into another eight. The weekday ruler starts the day. Count five places inclusively from it on the Sun, Mars, Jupiter, Mercury, Venus, Saturn, Moon, Rahu wheel to start the night. For example, Sunday starts with the Sun and its night starts with Venus. Before sunrise the preceding night still applies. A period includes its start and ends just as the next begins. Time left rounds up to a whole percent. Missing solar events leave the affected periods unavailable.

## House Arudha rulers

In **Analysis → Arudha Padas** or **Explore → Divisions → Arudhas**, compare projections using three conventions. **Standard** uses the seven traditional sign rulers. **Co-rulers** substitutes Ketu for Mars in Scorpio and Rahu for Saturn in Aquarius. **Extended** also uses the Moon in Taurus, Rahu in Virgo and Ketu in Pisces. All three use the same axis correction. The choice applies to the current house table only. Graha Arudhas, Yoga rules, summaries and period calculations keep their existing methods.

## Reading the detailed Kundli

**Explore → Detailed report** opens a scrollable reading. The overview uses the current seven or eight Chara Karakas. Each house includes its occupants, full planetary aspects, the ruler's D1 and D9 placements and the standard Arudha. House cards and point cards use whole signs from the original D1 Lagna. The planetary positions table follows the selected house settings.

The report uses the default special point conventions even after experiments in Explore. Local sunrise begins the day. Gulika uses the start of the Saturn portion and Mandi its middle. Other timed Upagrahas use the start of their portions. Vyatipata uses reflection and Deha uses Gulika. When solar events are unavailable, the eleven independent points remain visible. The other fifteen points and the day or night Sahams require solar times.

Each card gives the D1 longitude, sign ruler, Nakshatra, Pada, star ruler and D9 sign. Nearest compares the absolute wrapped longitude difference against the nine chart bodies, including both nodes. It reports distance without applying an orb. The Saham cards show each day or night formula and any 30° correction. Search filters affect only the on-screen reading. The print dialog receives all rows in the selected report sections.

## Predictions

**Standouts** highlights bodies in the first house and the ruler of the rising sign. It also checks for a body within 3° of the Ascendant or another body, three or more bodies in a sign, exaltation, debilitation, own sign, combustion and a sign repeated in D9. The contact test uses the shorter ecliptic arc, including exactly 3°. Contacts may cross a sign boundary. Grouping by sign is a separate test. The thresholds are display choices for Planets. Whole-sign houses always start at the original D1 Lagna.

First-house placements appear first. Within each group the number of matching clues determines the order. Nothing is compared with other people's charts. **All planets** shows the complete set in planetary order. The meaning of a planet is combined with the house it occupies. For example, the Moon's association with the mind in *Brihat Parashara Hora Shastra*, chapter 3, informs a reading of emotional expression in the first house. The examples and suggestions are original prompts for reflection. The rules do not measure personality or determine future events.

### Dasha outlooks

**Predictions → Dashas** uses the same birth Moon, Nakshatra fraction, year length and Vimshottari boundaries as Timing. The calculation divides the full Mahadasha into Antardashas before clipping to birth and 120 Dasha years. The start is inclusive. At the end instant the next period takes over. First and last dates show the part inside the window. Period buttons jump to the beginning of the visible interval. The calendar uses noon in the chart's time zone, limited to the visible interval on its first and last days. If today is outside the window the view starts at birth. Previous and Next cross Mahadasha boundaries.

Planets uses a qualitative summary inspired by the Dasha and Antardasha chapters of *Brihat Parashara Hora Shastra*. The texts describe individual combinations and exceptions. The following simplified reading is specific to this app.

- For each lord, occupancy in D1 whole-sign houses 1, 4, 5, 7, 9, 10 or 11, exaltation or own sign indicate support. Houses 6, 8 or 12, combustion or debilitation indicate pressure. Houses 2 and 3 give context only.
- A possible cancellation adds a supporting clue while keeping the debilitation visible. The test checks whether the ruler of the debilitation sign or exaltation sign is angular from Lagna or the Moon.
- Rahu and Ketu use their occupied house. Their sign ruler supplies dignity, possible cancellation and combustion. House ownership, Nakshatra, D9 and Shadbala provide context. Strength alone does not determine whether a period will be easy.
- Compare the subperiod lord's D1 sign with the major lord's sign, counting the latter as one. The fifth and ninth suggest support. The sixth, eighth and twelfth suggest pressure. A repeated lord is read once.
- Support alone gives **Supportive**, pressure alone gives **Challenging**, and both give **Mixed**. With neither the result is **No clear lean**. These labels describe which conditions are present. They give no probability or guarantee of an event.

The concrete example follows the subperiod lord's occupied house. The action prompt follows the subperiod lord. These are original illustrations. Use **Timing** for finer subdivisions and transit dates.

### Reading period timelines

In Timing, the six active rulers follow the selected transit instant. Each level shows its own elapsed percentage. The list below shares one time scale across siblings. A bar spans its start and end within the full list, even when a planet filter hides other entries. The vertical marker appears only if the selected instant falls in that range. A period includes its start and excludes its end. Selecting an active level or a row shows that period's exact times, export, entry chart and children. The parent buttons let you return directly to earlier levels.

In Explore, select a ruler in the running planetary, sign or compressed period table to inspect that level. Each running row measures progress within its own interval. The major and subdivision lists compare lengths over a shared range. Duration labels use elapsed time with 24-hour days and 365.25-day years. The original Dasha year setting and any sign-year values stay separate. Reports and overlapping Mahadashas use UTC. The Predictions comparison uses the birth zone and only the part of the major period inside its reading window.

### Life areas and the next change

**Predictions → Life areas** connects twelve topics to the original D1 houses. Work opens H10 and partnerships opens H7. A direct link means that a period lord rules or occupies the house or casts a full planetary aspect on it under the same rules as Profile. Nodes participate through occupancy. A planet can have more than one connection.

The date follows the Dasha outlook, defaulting to the current instant or birth outside the window. The next three links start when a connected subperiod begins or a connected major lord takes over. A continuing major link alone would repeat on every row, so it stays in the current reading. Labels describe the overall pair of lords. The topic examples and questions are prompts for reflection. Missing connections say nothing about whether an event can occur.

**Next change** compares the lords, house topics and overall reading on each side of the exact subperiod boundary. It also handles simultaneous major and subperiod changes. **Explore next focus** opens the incoming subperiod lord’s occupied house at that instant. The preview ends at the end of the 120-year window.
