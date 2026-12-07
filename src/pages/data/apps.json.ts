// /data/apps.json: the current revision. Browsers may cache it for up to
// 10 minutes; to follow live changes, poll /data/version.json instead.
// Media paths are relative to https://apps.chidigitalexperience.org/media/.
import { data } from '../../lib/data';

export const GET = () => new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } });
