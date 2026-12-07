// /data/revisions/NNN.json: immutable copy of the current revision.
import { data } from '../../../lib/data';
import { revisionFile } from '../version.json';

export const getStaticPaths = () => [{ params: { rev: revisionFile(data.revision) } }];

export const GET = () => new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } });
