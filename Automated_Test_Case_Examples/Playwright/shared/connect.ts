import { request, test, type APIRequestContext } from '@playwright/test';
import { DEMO_URL, LIVE, env, missing } from './environment.ts';

/** Opens an API connection. A live test is skipped if any of its settings are missing. */
export async function connect(
  system: 'SAP' | 'ORACLE',
  options: { signedIn: boolean; alsoNeeds?: string[] },
): Promise<APIRequestContext> {
  const settings = [`${system}_API_URL`, `${system}_API_USER`, `${system}_API_PASSWORD`, ...(options.alsoNeeds ?? [])];
  const unset = LIVE ? missing(settings) : [];
  test.skip(unset.length > 0, `Live run needs: ${unset.join(', ')}`);
  return request.newContext({
    baseURL: LIVE ? env(`${system}_API_URL`) : DEMO_URL,
    httpCredentials: options.signedIn
      ? {
          username: LIVE ? env(`${system}_API_USER`) : 'demo',
          password: LIVE ? env(`${system}_API_PASSWORD`) : 'demo',
          send: 'always',
        }
      : undefined,
  });
}
