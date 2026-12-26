import type { APIResponse } from '@playwright/test';
import type { RequisitionItem } from '../test-data.ts';

/** What the business cares about, whichever system it came from. */
export interface SavedRequisition {
  number: string;
  description: string;
  quantity: number;
  unitPrice: number;
  currency: string;
  /** Not every API returns this on the requisition header. */
  status?: string;
}

export interface RequisitionApi {
  /** Sends the create request and returns the raw response, so errors can be tested too. */
  create(item: RequisitionItem): Promise<APIResponse>;
  /** Creates a requisition, sends it for approval if that is a separate call, and returns its number. */
  raise(item: RequisitionItem): Promise<string>;
  read(requisitionNumber: string): Promise<SavedRequisition>;
}

export async function mustSucceed(response: APIResponse, action: string): Promise<any> {
  if (!response.ok()) {
    throw new Error(`${action} failed with ${response.status()}: ${await response.text()}`);
  }
  return response.json();
}
