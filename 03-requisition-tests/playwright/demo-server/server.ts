/**
 * Practice server. Not SAP or Oracle software.
 * It serves the demo screens and answers the few API calls the tests make,
 * using the address and field names from the public SAP and Oracle API guides.
 * Requisitions are kept in memory and disappear when it stops.
 */
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { DEMO_PORT, DEMO_URL } from '../src/environment.ts';

const SCREENS = new URL('../../selenium/demo-app/index.html', import.meta.url);
const SAP = '/sap/opu/odata/sap/API_PURCHASEREQ_PROCESS_SRV';
const ORACLE = '/fscmRestApi/resources/11.13.18.05/purchaseRequisitions';
const LOGIN = `Basic ${Buffer.from('demo:demo').toString('base64')}`;

const sapSaved = new Map<string, any>();
const oracleSaved = new Map<string, any>();
const sessions = new Map<string, string>(); // session cookie -> CSRF token
let nextNumber = 10_000_000;

function send(res: ServerResponse, status: number, body: unknown, headers: Record<string, string> = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json', ...headers });
  res.end(JSON.stringify(body));
}

async function readJson(req: IncomingMessage): Promise<any> {
  let text = '';
  for await (const chunk of req) text += chunk;
  return JSON.parse(text);
}

async function sap(req: IncomingMessage, res: ServerResponse, url: URL) {
  const refuse = (status: number, message: string) =>
    send(res, status, { error: { code: 'DEMO', message: { lang: 'en', value: message } } });
  const session = /demo_session=(\w+)/.exec(req.headers.cookie ?? '')?.[1] ?? '';

  if (req.method === 'GET' && url.pathname === `${SAP}/`) {
    const id = randomBytes(8).toString('hex');
    const token = randomBytes(12).toString('hex');
    sessions.set(id, token);
    return send(res, 200, { d: { EntitySets: ['A_PurchaseRequisitionHeader'] } }, {
      'x-csrf-token': token,
      'Set-Cookie': `demo_session=${id}; Path=/; HttpOnly`,
    });
  }
  if (req.method === 'POST' && url.pathname === `${SAP}/A_PurchaseRequisitionHeader`) {
    const token = sessions.get(session);
    if (!token || req.headers['x-csrf-token'] !== token) return refuse(403, 'CSRF token validation failed');
    const body = await readJson(req);
    const lines = body.to_PurchaseReqnItem?.results ?? [];
    if (!lines.length || lines.some((line: any) => !(Number(line.RequestedQuantity) > 0))) {
      return refuse(400, 'Enter a quantity greater than zero');
    }
    const PurchaseRequisition = String(nextNumber++);
    sapSaved.set(PurchaseRequisition, { ...body, PurchaseRequisition });
    return send(res, 201, { d: { PurchaseRequisition } });
  }
  const number = /A_PurchaseRequisitionHeader\('(\d+)'\)$/.exec(url.pathname)?.[1];
  const saved = number && sapSaved.get(number);
  return req.method === 'GET' && saved ? send(res, 200, { d: saved }) : refuse(404, 'Not found');
}

async function oracle(req: IncomingMessage, res: ServerResponse, url: URL) {
  const refuse = (status: number, title: string) => send(res, status, { title, status: String(status) });

  if (req.method === 'POST' && url.pathname === ORACLE) {
    const body = await readJson(req);
    if (!body.lines?.length || body.lines.some((line: any) => !(line.Quantity > 0))) {
      return refuse(400, 'Quantity must be greater than zero');
    }
    const id = nextNumber++;
    const saved = { ...body, RequisitionHeaderId: id, Requisition: `REQ-${id}`, DocumentStatusCode: 'INCOMPLETE' };
    oracleSaved.set(String(id), saved);
    return send(res, 201, saved);
  }
  if (req.method === 'POST') {
    const saved = oracleSaved.get(url.pathname.split('/').at(-1) ?? '');
    if (!saved) return refuse(404, 'Not found');
    if ((await readJson(req)).name !== 'submitRequisition') return refuse(400, 'Unknown action');
    setTimeout(() => (saved.DocumentStatusCode = 'PENDING APPROVAL'), 500); // finishes in the background
    return send(res, 200, { result: 'SUCCESS' });
  }
  const number = /^Requisition=(.+)$/.exec(url.searchParams.get('q') ?? '')?.[1];
  const items = [...oracleSaved.values()].filter((saved) => saved.Requisition === number);
  return send(res, 200, { items, count: items.length, hasMore: false });
}

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', DEMO_URL);
  try {
    if (url.pathname === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return void res.end(readFileSync(SCREENS));
    }
    const handler = url.pathname.startsWith(SAP) ? sap : url.pathname.startsWith(ORACLE) ? oracle : undefined;
    if (!handler) return send(res, 404, { title: 'Not found' });
    if (req.headers.authorization !== LOGIN) return send(res, 401, { title: 'Sign in first' });
    await handler(req, res, url);
  } catch {
    send(res, 400, { title: 'The request could not be read' });
  }
}).listen(DEMO_PORT, '127.0.0.1', () => console.log(`Demo server: ${DEMO_URL}`));
