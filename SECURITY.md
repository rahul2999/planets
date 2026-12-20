# Security and privacy

Planets computes charts in the browser. A normal Charts or Compare tab uses session storage to recover the open reading on refresh. When the page unloads, the temporary record can include an unsaved birth, notes and a comparison birth. Saved charts are referenced by ID. The app removes the temporary record on startup and reads it only on a Charts or Compare reload. The browser may retain tab data when restoring a session. Use a private session under Saved to keep details in memory and clear them on reload. Saved records live in this browser's IndexedDB. Clearing site data can erase them. JSON exports include birth details and private notes in plain text. Keep these files private. Editing a saved chart and saving again creates a new record.

The daily view remembers a manual city choice locally. With permission, it can use a device position for solar estimates without saving coordinates. Using device location for a birth chart includes those coordinates in any saved record or backup. Library backups can omit names and notes. Dates, times, locations and calculated reports may still identify someone. The app requests its own static files from its host. It does not send birth details or coordinates to a remote service.

Report vulnerabilities privately through the repository's security reporting feature when available. Otherwise request a private contact in an issue without disclosing exploit details. Include the revision, browser and a minimal synthetic reproduction.

Keep names, real birth times, locations, personal charts, access tokens and local paths out of reports, screenshots and fixtures. Review the files prepared for publication before deploying.
