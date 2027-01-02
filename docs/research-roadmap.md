# Research tab roadmap

**In progress** · Phases 1 and 2 are live. Each phase can span several small pull requests within the same release.

[Main roadmap](feature-roadmap.md) · [Current comparison and research behaviour](design.md#comparison-overlay-and-research) · [Privacy](../SECURITY.md)

## Review at a glance

| Phase | What becomes possible |
| --- | --- |
| [1 · Navigation](#phase-1-move-comparison-and-existing-research) | Choose a pair on Home, read it in Charts and search existing records in Research |
| [2 · Evidence](#phase-2-establish-the-public-catalogue-rules) | Decide which public birth details are suitable to publish |
| [3 · People](#phase-3-build-the-catalogue-and-people-search) | Look up a person and inspect the evidence behind their chart |
| [4 · Matches](#phase-4-find-shared-placements-and-combinations) | Find people who share a selected placement or a set of conditions |
| [5 · Patterns](#phase-5-explore-patterns-across-groups) | Compare frequencies and see who was counted |
| [6 · Saved studies](#phase-6-save-studies-and-grow-the-collection) | Repeat a study and track changes as coverage grows |

## What people should be able to do

- Find a celebrity or other public figure by name, inspect the evidence behind the birth details and open the chart in Planets.
- Ask “Who else has my Moon Nakshatra?” or “Who shares this combination of placements?” without uploading a chart.
- Compare how often a pattern occurs in two groups, see who was counted and inspect the exceptions.
- Pick two people on Home and see both charts and the existing comparison analysis inside Charts.

Keep Planets free, mobile-first and browser-based on GitHub Pages. Use local calculations, static data files and no accounts, tracking or external runtime services.

## Navigation

**Home · Charts · Research · Saved · Changelog**

| Place | Behaviour |
| --- | --- |
| Home | Keep one **Compare charts** widget. Pick A and B from Saved, enter details or search Public charts. Offer the open chart as a quick choice. **Compare charts** opens Charts in pair mode. |
| Charts | Show either the current reading or the pair. **Back to single chart** restores the reading and its tab. **Change pair** returns to the populated Home widget. |
| Research | Replace the Compare navigation item. Choose **Public charts**, **My charts** or **Practice** and apply placement filters. Open a result in Charts and return to the same search. |
| Saved | Keep personal library management. The existing **Research charts** entry becomes a shortcut to Research with **My charts** selected. |
| Changelog | Keep the current history. Show catalogue revisions separately inside Research. |

Home is the only place to start a comparison. In Research, **Add to pair** fills A or B. Once both are selected, **Review pair** focuses the Home widget. If both slots already contain people, ask which to replace. Never discard the open chart or an unfinished Home form.

## Phase 1. Move comparison and existing research

**Goal** Make the new navigation usable before any public birth data ships. Work on matching and patterns can use Practice while the public catalogue is under review.

- [x] Move the existing comparison view under Charts. Keep side-by-side charts, enlargement, overlay, reference changes, division switching, swap, matching, connection analysis, reports and print.
- [x] Keep the first chart’s calculation settings for both people and show that choice. Swapping recalculates both. Changing the displayed division keeps matching on D1.
- [x] Preserve the single reading and pair independently. Reload the active Charts mode, handle Back and Forward, and translate old `#compare` links to pair mode when a valid pair exists. Otherwise focus the Home widget and explain what is missing.
- [x] Replace the Compare tab with Research. Move the existing [research filters](../src/features/research/research.ts) and fictional practice charts into it. Keep the seven and eight Karaka options, division, planet, Nakshatra, Pada, counts, chart opening and pair selection.
- [x] Preserve private sessions and hidden details. Resolve saved choices by ID. After a deletion, keep the remaining choice and explain which slot needs attention. Clearing the pair leaves library records alone.

**Ready when** A phone user can open a chart, choose a second person on Home, inspect and refresh the pair in Charts, then return to the original reading. Existing Saved and Practice searches still give the same results.

## Public charts today

**Revision 2** contains 27 deceased public figures. The collection leans heavily towards French scientists. Results describe this collection only. Many earlier births fall outside the supported years 1900–2100. Grow coverage with documented records that permit redistribution and retain their source links and required credits.

| Label | Meaning |
| --- | --- |
| AA (23) | Civil birth evidence or a contemporary delivery record, including transcriptions |
| A (4) | A family or household account |
| ○ New (2) | Searchable evidence only. Resolve the historical clock before using it in calculations. |
| ◐ Reviewed (25) | Checked birth and death evidence. Read the precision label and any remaining caveats. |
| ✓ Verified (0) | Reserve for a human review confirming independent evidence for both events and resolution of conflicts. Two links alone are insufficient. |

Grades describe the **Planets** assessment of birth evidence. They do not certify clock precision or reproduce another catalogue’s ratings. The app labels rounded times and calculates at the reported time. A house, Pada or divisional sign can change with a small shift. Repeat a study using only recorded times.

Death details must belong to the same person. Match names, aliases, birth date and birthplace before using a civil entry. Keep the year if the day conflicts. A death time needs two distinct publishers supporting the same person, local date, time and zone. Distinguish death from discovery, pronouncement and announcement. In this revision, 24 people have a full death date, three have a year only, 24 have a place and two have a published clock time. Missing times remain null.

### Using the public files with ChatGPT

Open **Research → Public charts → Analyse with ChatGPT**. Upload the placements file for all eligible people, or choose **Export matches** for just the people who matched. The app never sends charts to a model. Public exports exclude saved charts, practice records, pair choices and search text.

| File | Contents |
| --- | --- |
| [public-charts.json](../public/research/public-charts.json) | `planets.public.v1` with names, aliases, fields, birth claims, clock precision, local and UTC values, city centres, evidence, death details, notes and review status |
| `research/placements.json` | `planets.placements.v1` generated on build with D1 and D9 positions for 25 people. Each division has 12 bodies and Lagna. Includes sign, longitude, whole-sign house, Nakshatra, Pada, star lord, D1 motion and both D1 Karaka schemes. |
| `planets-public-matches.json` | Same placement format, plus the selected division, filter criteria excluding free text, eligible count and matched count. Includes matches beyond the first screen. |

Join records by `id` within the same `revision`. The fixed profile uses Lahiri and mean nodes. Count people once per condition. For example, ask for the distribution of D1 Moon Nakshatras, the denominator, how many records have approximate times and whether excluding them changes the result. Avoid inferring causation or estimating population frequencies.

## Phase 2. Establish the public catalogue rules

**Goal** Use the [publication and review guide](public-chart-review.md) to check each person before importing a collection.

- [x] Start with a pilot of 25 well-documented historical figures across arts, sport, science and public life, spanning different places and generations. Prefer deceased adults for the pilot. Include examples with uncertain times so the limits are visible.
- [x] Prioritise birth records made public for reuse, first-person accounts and traceable biographies. Treat unsourced celebrity charts as leads only. Verify each claim, record permission to redistribute and retain required attribution. Check that any licence conditions fit a downloadable static dataset.
- [x] Keep code rights separate from data permissions. Resolve the repository’s restrictions on publishing personal birth records and source references before including real records. Use fictional fixtures in tests and screenshots. Do not copy chart images, biographies or bulk lists.
- [x] Define a separate review path for living public figures, including publication scope, evidence of permission and a correction or removal process. Exclude minors, private contacts, home addresses, private notes and speculative personal claims.

| Record | Minimum information |
| --- | --- |
| Person | Stable ID, public name, aliases, disambiguation label, documented occupation tags and region |
| Birth claim | Original local date, calendar, time as reported or unknown, precision or range, city, country, coordinates, time zone and any offset ambiguity |
| Evidence | Source title, author or issuing body, locator, evidence type, review date, reuse basis, attribution and conflicting claims |
| Calculation | Resolved instant or supported interval, time-zone decision, profile, model version and catalogue revision |

One person can have several claims. Keep conflicting times separate and never average them. Distinguish **documented**, **reported**, **disputed** and **unknown** from the precision of the clock reading. A time given to the minute can still be disputed.

**Ready when** A reviewer can trace a fictional record from mock evidence to chart, reject an unlicensed record, reconcile duplicate names, mark an unresolved conflict and withdraw a record without reusing its ID.

## Phase 3. Build the catalogue and People search

**Goal** Find a public figure and see how reliable each placement is.

- [ ] Build a repeatable import and review process. Validate dates, calendar conversions, city coordinates, historical time zones, daylight-saving gaps and repeated hours. Flag unsupported dates outside the current 1900–2100 range. Keep the original claim alongside every correction.
- [ ] Publish reviewed records as versioned static files with counts and checksums. Load a small name and alias index on demand. Fetch groups of records from the same site and use a browser worker for indexing. Keep personal queries, names typed into search and birth details out of requests and URLs.
- [x] Start Research with **Public charts**, **My charts** and **Practice**. Search names, aliases, occupations, birth locations and years with accent tolerance. Filter by birth evidence and review status.
- [ ] Extend search to spelling variants, era ranges and time precision.
- [ ] On a result, show the name, field, time quality, Moon star if known and the reason it matched. Open an evidence panel or a read-only chart. **Save a copy** creates an independent local record. Catalogue updates never overwrite it.
- [x] Allow public records in the Home picker. A comparison or full timed chart requires a confirmed place and one resolved birth instant.
- [ ] Offer the existing limited reading for an unknown time or range and explain which features are unavailable.

### How uncertain times affect results

| Input | Treatment |
| --- | --- |
| One supported instant | Calculate the chart using the selected settings. Show evidence quality even when a time looks exact. |
| Approximate or bounded time | Use the stated uncertainty interval. If the bounds are unclear, keep timing-sensitive facts unresolved. |
| Date only | Check the full local civil day. Never insert noon as a birth time. |
| Conflicting claims | Show alternatives. Accept a placement as stable only if every supported alternative agrees and no relevant claim is unresolved. |
| Missing place, unresolvable time or unsupported date | Keep the person discoverable by name. Exclude affected calculations and give a reason. |

Evaluate each requested fact independently. A stable Moon Nakshatra can have an uncertain Pada. A stable Sun sign can coexist with an unknown Ascendant. Check intervening boundary crossings, including a crossing followed by a return. Equal endpoints alone are insufficient. If stability cannot be established, mark it **uncertain**. Hide unreliable houses, divisional placements and Dasha dates.

**Ready when** A fictional pair of namesakes opens correctly, a repeated clock hour prompts review, and a Moon crossing during an unknown birth day produces no definite Moon-star match. A failed dataset download leaves Home, Charts and Saved usable.

## Phase 4. Find shared placements and combinations

**Goal** Answer “Who else has this?” with a list the user can verify.

- [ ] Start with **Use my open chart**, **Choose a person** or **Build a search**. A reference chart supplies only the conditions the user selects. Keep it local and exclude it from its own results.
- [ ] Offer single-tap starts for the same Moon Nakshatra, the same star and Pada, the same Lagna, and the same planet in a sign or house. Include Sun through Saturn, Rahu, Ketu and Lagna where the rule applies.
- [ ] Let users add, edit and remove conditions. Support **All** and **Any** with explicit grouping. Keep planet, star, Pada, division and Karaka on the same condition tied to the same body. Distinguish “Moon in Rohini” from “any planet in Rohini”.
- [ ] Extend to sign conjunctions, degree separations with a visible tolerance, aspects, dignity, retrograde motion, house rulers, Tara and named Yogas. Use existing definitions and display the rule, reference and division used.
- [ ] Show a live count, readable query, matching placements and any uncertain conditions. Offer a separate **Partial matches** view with the matched and missing conditions visible. Keep exact matches separate from suggestions.
- [ ] On mobile, keep **Add condition**, **Reset** and the result count in reach. Use tap targets, wrapping filter labels and a scrollable result list. Preserve filters and scroll position when returning from Charts.

### Search examples

| Question | Conditions | What a match must show |
| --- | --- | --- |
| Who shares my Moon star? | D1 Moon in the reference Moon’s Nakshatra | Star and Pada, with Pada optional unless requested |
| Who shares this combination? | D1 Moon in Swati **and** D1 Mercury in Sagittarius | Both placements in one person |
| Which people have Saturn with Mars? | D1 Saturn and Mars in the same sign | Sign and angular separation, with an optional degree limit |
| Does the pattern recur in another division? | Venus in Libra in D1 **and** D9 | Both calculated signs with the division method |
| Which people have Mercury in Pratyak? | Mercury’s natal Tara from each person’s own Moon | Birth Moon star, Mercury star and inclusive count |

### Consistent comparisons

Keep the existing individual settings when browsing saved charts. For a group study, display one shared calculation profile. Start with Lahiri, mean nodes, D1 whole signs from birth Lagna and the equal 27-star grid. Include the chosen division method and Karaka scheme. Recalculate or invalidate cached results when the settings, engine version, claim or catalogue change. Never change a saved chart’s settings to run a study.

For **All**, one definite failure rules out the match. For **Any**, one definite success establishes it. Otherwise a missing fact that could change the answer makes the result uncertain. Evaluate linked conditions together over each possible birth interval. Two placements that occur at incompatible times cannot make a confirmed match.

**Ready when** The result list agrees with a hand-checked fictional set covering repeated names, shared stars, different Padas, node settings, mixed divisions and unknown times. Opening a match reproduces its evidence under the study profile.

## Phase 5. Explore patterns across groups

**Goal** Start with a question, see how often it occurs and inspect the underlying charts.

- [ ] **Nakshatra explorer.** Pick a planet or Lagna. Show all 27 stars with counts and percentages, including zeroes. Tap a star to see Padas and matching people. Switch the same group from Moon to another planet without losing filters.
- [ ] **Placement explorer.** Compare signs, houses, conjunctions, aspects and combinations. Offer a planet-by-star grid on wide screens and a ranked list with the same values on phones.
- [ ] **Compare groups.** Define group A and a reference group B by field, era, region or saved collection. Default B to the other eligible people in the same catalogue. Disclose overlapping members, repeated claims and exclusions. Offer a same-era comparison for slow planets.
- [ ] **Find combinations.** Start with a chosen placement and rank additional conditions by co-occurrence count. Show the base frequency as well as the frequency within the selected group. Let users inspect matches and counterexamples. Keep exploratory suggestions separate from user-defined tests.
- [ ] **Explain the result.** Display matches, eligible people, the full group size, exclusions by reason, percentage and percentage-point difference. Count each person once per condition. For “any planet”, distinguish people from placement occurrences. When no one qualifies, show “No eligible charts”.
- [ ] Show small-sample warnings, missing-time rates, uneven coverage and selection bias. Label patterns as descriptions of this collection. Avoid claims that a placement causes fame, predicts success or represents the general population.

### Worked example · fictional counts

A visitor selects **Moon in Swati**, filters group A to performers and compares it with the rest of the same catalogue.

| Group | People | Uncertain or unavailable | Eligible | Matches | Share |
| --- | ---: | ---: | ---: | ---: | ---: |
| Performers | 50 | 10 | 40 | 6 | 15% |
| Other people | 100 | 20 | 80 | 8 | 10% |

The observed difference is **5 percentage points**. Opening 6 shows the six matches. Opening 10 in the exclusions column explains why those people could not be counted. Adding a Pada condition may change both denominators. Recompute both groups before displaying a new comparison.

**Ready when** Each number can be traced to the underlying list. Tests cover duplicate claims, a person with several matching planets, a zero denominator, a tied ranking and overlapping groups.

## Phase 6. Save studies and grow the collection

**Goal** Let visitors repeat a search as the catalogue changes and see why the results differ.

- [ ] Save a named study locally with its filters, group definitions, calculation profile, catalogue revision and engine version. Reopen it after refresh and flag changes to the underlying data. Keep private studies in memory only.
- [ ] Export an aggregate CSV or a portable study definition in JSON. Preview the contents and omit birth records, personal chart identifiers, notes and exact private placements by default. If a reference chart is needed, ask the recipient to select it locally.
- [ ] Publish a coverage summary by field, region, era and birth-time quality. Grow in reviewed batches, starting with a proposed 100-person milestone after the pilot. Prioritise reliable evidence and gaps in coverage over a fixed headcount.
- [ ] Track additions, corrections, disputes and withdrawals by revision. Invalidate stale indexes and handle missing catalogue entries gracefully. Explain that downloaded copies are outside the app’s control.
- [ ] Measure the initial download, memory and query time on a mid-range phone before each expansion. Defer catalogue work until Research or the public picker opens. Allow cancellation, show progress and recover from missing or incompatible files.

**Ready when** Reopening a study on the same data reproduces its counts. A changed revision is visible, a withdrawn person no longer appears, and opening Home alone downloads no catalogue.

## Delivery and review

- [x] **First build after review** Move the navigation and comparison flow using existing charts. Verify the old link, editing, deletion, reload, hidden details and private sessions.
- [ ] **First data milestone** Prove the evidence model and uncertainty rules with fictional records. Review redistribution terms and the public-data policy before publishing a pilot.
- [ ] **First research milestone** Deliver name lookup, a Moon-star search and a two-condition search with inspectable results. Then expand to group comparisons and saved studies.
- [x] Use focused branches, small commits and squash-merged pull requests. Include the relevant local checks, keyboard navigation, screen-reader labels and phone layouts at 320 and 390 pixels. Check desktop at 1280 pixels. Keep CI off and publish app changes manually from merged main.

**Decisions for review** The proposal uses a shared Home picker, starts with 25 historical figures, excludes uncertain matches from default counts and uses one common profile for group studies. The pilot size and coverage targets can change after reviewing the sources.
