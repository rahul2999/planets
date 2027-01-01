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
