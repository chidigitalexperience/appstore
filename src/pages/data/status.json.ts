// /data/status.json: live-app check results (see schema/status.schema.json).
// The build publishes DATA_DIR/status.json if there is one. During CHI the
// live-app check replaces this file every 30 minutes.
import { status } from '../../lib/data';

export const GET = () => new Response(JSON.stringify(status), { headers: { 'Content-Type': 'application/json' } });
