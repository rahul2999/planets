# Public chart review

Use this guide before including records in [Public charts](../public/research/public-charts.json). Each publication is a permanent public download. The [catalogue checks](../src/features/research/catalogue.ts) catch inconsistent fields. A reviewer still needs to inspect the sources.

## Which sources can help?

| Source | Useful evidence | Publication decision |
| --- | --- | --- |
| Open Gauquelin Database | Thousands of timed leads, including sports, politics and the arts. The catalogue distinguishes a much smaller set linked to certificates. | Preserve CC BY-SA attribution. Inspect the registry transcription, clock and identity before grading. Membership in a group alone confers no grade. |
| Archives de Paris | Historical civil registers searched by date and arrondissement | Look up the original birth entry, distinguishing event time from registration time. Check access, rights and required archive references for each extract. |
| London Gazette | Dated official announcements, sometimes giving an exact local clock time | Cite the issue and page. Credit Crown copyright and the Open Government Licence where applicable. Cross-check identity because the child can be unnamed. |
| INSEE and national library records | Death date, town, names and disambiguation | Use the matching birth details and registry locator. A date alone supplies no death time. |
| Direct accounts, public archives and biographies | Corroboration or leads | Cite individual facts. Do not reproduce prose, collections, scans or images. A catalogue that permits browsing alone cannot supply a downloadable export. |

## Review a candidate

1. Establish scope and reuse terms before importing. Confirm the person was a public figure and died as an adult. Check that redistribution in static JSON, derived files and further reuse are permitted. Keep excluded candidates outside Git and the site.
2. Search existing names and aliases. Compare full birth date, city and country. Inspect the civil reference and biographical evidence to separate namesakes. Merge corrections under the original stable ID. If two identities remain indistinguishable, hold both for review.
3. Record the original local Gregorian date, clock, city, country, city-centre coordinates, IANA zone and UTC value. Label rounding separately. A family or household report qualifies for A. A traceable civil or delivery record qualifies for AA. These are Planets evidence grades.
4. Associate each source URL with its issuing body and reuse basis in `policies`. For reference-only sources, use independently checked facts and keep only citations. Never use that category to import a restricted dataset. Record the locator, check date, evidence type and relevant clock decision. Reviewers must check permission per item even for a known publisher.
5. Keep conflicting clocks separately in `review.alternativeTimes` with source links. Flag `Birth clock`, set the clock to `Unresolved`, and leave the record New. The UTC field for such records is only a candidate civil conversion. No placements or pair choices are published. Do not average times. Hold missing dates, unknown clocks and unsupported calendars outside this export.
6. Match death claims back to the same birth. Use only the year if the day conflicts. A clock needs two distinct publishers agreeing on ID, date, time and zone. Identify shared underlying evidence. Withhold discovery, admission, announcement and pronouncement times. Keep the clock and zone null if uncertain.
7. Mark Reviewed after inspecting evidence and disclosing any residual limitations. Verified requires a separate documented corroboration in `review.independentCheck`, distinct publishers for both events and no open conflicts. Syndicated copies of a single announcement are insufficient.
8. Increment the revision, run `npm run check` and the browser suite. Confirm the displayed evidence and the placement export agree. The [fictional review tests](../tests/unit/features/catalogue.test.ts) exercise conflicting clocks, absent permissions, aliases, namesakes, minors, withdrawal and the path to a calculated chart.

## Living people, corrections and withdrawal

Living people remain outside the public files. For any future proposal, first verify adult status, public relevance and identity privately. Obtain specific documented permission for the exact fields, coordinates at city level, worldwide redistribution, downloadable derivatives and analysis. Explain that published copies can persist. Require independent review of that scope, the sources, correction contact and consent withdrawal process before changing the current deceased-only rule. Exclude minors, private contacts, addresses and personal notes. Keep consent documents out of the repository.

For corrections, report the stable public ID and disputed field only. Use the [private reporting route](../SECURITY.md) for sensitive details. Withhold disputed fields immediately. For withdrawal, remove the record, reserve its ID permanently in `retiredIds`, increment the revision, regenerate and republish all files. Verify absence from search, comparisons and downloads. Existing downloads, history and locally saved copies may persist. History changes require separate owner approval.
