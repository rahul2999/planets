import { ArrowUpRight } from 'lucide-react';

declare const __HISTORY__: { hash: string; date: string; subject: string; bullets: string[] }[];

const summaries: Record<string, string[]> = {
  '004afa4': [
    'Added a mobile home page and sample charts you can rearrange.',
    'Added local saving and JSON backups.',
  ],
  '7653de6': ['Outlined the features planned for the first release.'],
  ee84b17: ['Kept testing and publishing manual during early development.'],
  f31e563: ['Made it easier to save small changes while building Planets.'],
  '2dd8da2': ['Added guides for using, testing and changing the site.'],
  bdfcc7d: ['Prepared the site for publishing.'],
  '87ac7a6': ['Added the interactive wheel, planet list and dark theme.'],
  '6311409': ['Added the first sample birth chart.'],
  '2b47500': ['Started Planets as a free, open-source project.'],
};

function notes(hash: string, subject: string) {
  return summaries[hash.slice(0, 7)] ?? [subject.replace(/ \(#\d+\)$/, '')];
}

export function Changelog() {
  return (
    <main tabIndex={-1} className="history">
      <h1>Changelog</h1>
      <p>Recent updates to Planets, newest first.</p>
      {!__HISTORY__.length && <p>History is available on the published site.</p>}
      {__HISTORY__.map(({ hash, date, subject, bullets }) => (
        <section key={hash}>
          <div className="row">
            <time dateTime={date}>
              {new Date(date).toLocaleDateString('en-GB', {
                timeZone: 'UTC',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </time>
            <a href={'https://github.com/rahul2999/planets/commit/' + hash} target="_blank" rel="noreferrer">
              <code>{hash.slice(0, 7)}</code>
              <ArrowUpRight />
            </a>
          </div>
          <ul>
            {(bullets.length ? bullets : notes(hash, subject)).map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
