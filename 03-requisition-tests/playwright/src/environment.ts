/** REQ_TARGET=live runs against your own TEST systems. The default is the demo server. */
export const LIVE = (process.env.REQ_TARGET ?? 'demo').toLowerCase() === 'live';
export const DEMO_PORT = 4310;
export const DEMO_URL = `http://127.0.0.1:${DEMO_PORT}`;

/** Names from the list that have no value, so a live test can say what it needs. */
export function missing(names: string[]): string[] {
  return names.filter((name) => !process.env[name]);
}

export function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Set the environment variable ${name}`);
  return value;
}
