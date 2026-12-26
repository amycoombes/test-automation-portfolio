import { randomUUID } from 'node:crypto';

export interface RequisitionItem {
  description: string;
  quantity: number;
  unitPrice: number;
  currency: string;
  deliveryDate: Date;
}

/** The scenario used in every tool. The description is unique, so runs never collide. */
export function monitorRequest(): RequisitionItem {
  const deliveryDate = new Date();
  deliveryDate.setDate(deliveryDate.getDate() + 14);
  return {
    description: `AUTOTEST monitor ${randomUUID().slice(0, 8)}`,
    quantity: 5,
    unitPrice: 249.5,
    currency: 'GBP',
    deliveryDate,
  };
}

/** Written out by hand, not calculated by the code under test. */
export const EXPECTED_TOTAL = { value: 1247.5, onScreen: '1,247.50 GBP' };
