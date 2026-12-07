// /data/version.json: the same pattern as the programme feed. Poll it with a
// unique query string, compare the revision, then fetch revision_url.
import { data } from '../../lib/data';

export const revisionFile = (n: number) => String(n).padStart(3, '0');

export const GET = ({ site }: { site: URL }) =>
  new Response(
    JSON.stringify({
      edition: data.edition,
      revision: data.revision,
      generated_at: data.generatedAt,
      latest_url: new URL('/data/apps.json', site).href,
      revision_url: new URL(`/data/revisions/${revisionFile(data.revision)}.json`, site).href,
    }),
    { headers: { 'Content-Type': 'application/json' } },
  );
