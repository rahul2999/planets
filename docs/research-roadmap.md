# Research tab roadmap

**Proposal for review** · All phases are pending. Implementation and catalogue work start after review. These are work stages, not separate releases.

[Main roadmap](feature-roadmap.md) · [Current comparison and research behaviour](design.md#comparison-overlay-and-research) · [Privacy](../SECURITY.md)

## What people should be able to do

- Find a public figure by name, inspect the evidence behind the birth details and open the chart in Planets.
- Ask “Who else has my Moon Nakshatra?” or “Who shares this combination of placements?” without uploading a chart.
- Compare how often a pattern occurs in two groups, see who was counted and inspect the exceptions.
- Pick two people on Home and see both charts and the existing comparison analysis inside Charts.

Keep Planets free, mobile-first and browser-based on GitHub Pages. Use local calculations, static data files and no accounts, tracking or external runtime services.

## Navigation

**Home · Charts · Research · Saved · Changelog**

| Place | Proposed behaviour |
| --- | --- |
| Home | Keep one **Compare charts** widget. Pick A and B from Saved, enter details or later search the public catalogue. Offer the open chart as a quick choice. **Compare charts** opens Charts in pair mode. |
| Charts | Show either the current reading or the pair. **Back to single chart** restores the reading and its tab. **Change pair** returns to the populated Home widget. |
| Research | Replace the Compare navigation item. Start with **People**, **Find matches** and **Patterns** as those features ship. Open a result in Charts and return to the same search. |
| Saved | Keep personal library management. The existing **Research charts** entry becomes a shortcut to Research with **My charts** selected. |
| Changelog | Keep the current history. Show catalogue revisions separately inside Research. |

Home is the only place to start a comparison. In Research, **Add to pair** fills A or B. Once both are selected, **Review pair** focuses the Home widget. If both slots already contain people, ask which to replace. Never discard the open chart or an unfinished Home form.

## Phase 1 · Move comparison and existing research

**Goal** Make the new navigation usable before any public birth data ships.

- [ ] Move the existing comparison view under Charts. Keep side-by-side charts, enlargement, overlay, reference changes, division switching, swap, matching, connection analysis, reports and print.
- [ ] Keep the first chart’s calculation settings for both people and show that choice. Swapping recalculates both. Changing the displayed division keeps matching on D1.
- [ ] Preserve the single reading and pair independently. Reload the active Charts mode, handle Back and Forward, and translate old `#compare` links to pair mode when a valid pair exists. Otherwise focus the Home widget and explain what is missing.
- [ ] Replace the Compare tab with Research. Move the existing [research filters](../src/features/library/research.ts) and fictional practice charts into it. Keep the seven and eight Karaka options, division, planet, Nakshatra, Pada, counts, chart opening and pair selection.
- [ ] Preserve private sessions and hidden details. Resolve saved choices by ID. After a deletion, keep the remaining choice and explain which slot needs attention. Clearing the pair leaves library records alone.

**Ready when** A phone user can open a chart, choose a second person on Home, inspect and refresh the pair in Charts, then return to the original reading. Existing Saved and Practice searches still give the same results.

## Phase 2 · Establish the public catalogue rules

**Goal** Agree on the evidence needed for one person before importing many.

- [ ] Start with a proposed pilot of 25 well-documented historical figures across arts, sport, science and public life, spanning different places and generations. Prefer deceased adults for the pilot. Include examples with uncertain times so the limits are visible.
- [ ] Prioritise birth records made public for reuse, first-person accounts and traceable biographies. Treat unsourced celebrity charts as leads only. Verify each claim, record permission to redistribute and retain required attribution. Check that any licence conditions fit a downloadable static dataset.
- [ ] Keep the MIT code licence separate from data permissions. Resolve the repository’s restrictions on publishing personal birth records and source references before including real records. Use fictional fixtures in tests and screenshots. Do not copy chart images, biographies or bulk lists.
- [ ] Define a separate review path for living public figures, including publication scope, evidence of permission and a correction or removal process. Exclude minors, private contacts, home addresses, private notes and speculative personal claims.

| Record | Minimum information |
| --- | --- |
| Person | Stable ID, public name, aliases, disambiguation label, documented occupation tags and region |
| Birth claim | Original local date, calendar, time as reported or unknown, precision or range, city, country, coordinates, time zone and any offset ambiguity |
| Evidence | Source title, author or issuing body, locator, evidence type, review date, reuse basis, attribution and conflicting claims |
| Calculation | Resolved instant or supported interval, time-zone decision, profile, model version and catalogue revision |

One person can have several claims. Keep conflicting times separate and never average them. Distinguish **documented**, **reported**, **disputed** and **unknown** from the precision of the clock reading. A time given to the minute can still be disputed.

**Ready when** A reviewer can trace a fictional record from evidence to chart, reject an unlicensed record, reconcile duplicate names, mark an unresolved conflict and withdraw a record without reusing its ID.

## Phase 3 · Build the catalogue and People search

**Goal** Find a public figure and see how reliable each placement is.

- [ ] Build a repeatable import and review process. Validate dates, calendar conversions, city coordinates, historical time zones, daylight-saving gaps and repeated hours. Flag unsupported dates outside the current 1900–2100 range. Keep the original claim alongside every correction.
- [ ] Publish reviewed records as versioned static files with counts and checksums. Load a small name and alias index on demand. Fetch groups of records from the same site and use a browser worker for indexing. Keep personal queries, names typed into search and birth details out of requests and URLs.
- [ ] Start Research with **Public figures**, **My charts** and **Practice** as separate sources. Search public names and aliases with spelling and accent tolerance. Filter by field, era, region, evidence and time precision. Show enough context to distinguish namesakes.
- [ ] On a result, show the name, field, time quality, Moon star if known and the reason it matched. Open an evidence panel or a read-only chart. **Save a copy** creates an independent local record. Catalogue updates never overwrite it.
- [ ] Allow public records in the Home picker. A comparison or full timed chart requires a confirmed place and one resolved birth instant. Offer the existing limited reading for an unknown time or range and explain which features are unavailable.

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

## Phase 4 · Find shared placements and combinations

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

Keep the existing individual settings when browsing saved charts. For a group study, display one shared calculation profile. Propose Lahiri, mean nodes, D1 whole signs from birth Lagna and the equal 27-star grid as the starting point. Include the chosen division method and Karaka scheme. Recalculate or invalidate cached results when the settings, engine version, claim or catalogue change. Never change a saved chart’s settings to run a study.

For **All**, one definite failure rules out the match. For **Any**, one definite success establishes it. Otherwise a missing fact that could change the answer makes the result uncertain. Evaluate linked conditions together over each possible birth interval. Two placements that occur at incompatible times cannot make a confirmed pair.

**Ready when** The result list agrees with a hand-checked fictional set covering repeated names, shared stars, different Padas, node settings, mixed divisions and unknown times. Opening a match reproduces its evidence under the study profile.
