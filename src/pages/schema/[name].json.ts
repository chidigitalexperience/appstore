// /schema/apps.schema.json and /schema/status.schema.json, served from schema/.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
// @ts-ignore: plain ES module
import { ROOT } from '../../../scripts/data.mjs';

export const getStaticPaths = () => [{ params: { name: 'apps.schema' } }, { params: { name: 'status.schema' } }];

export const GET = ({ params }: { params: { name: string } }) =>
  new Response(readFileSync(join(ROOT, 'schema', `${params.name}.json`), 'utf8'), {
    headers: { 'Content-Type': 'application/json' },
  });
