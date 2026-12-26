import type { RequisitionItem } from './test-data.ts';

/** Everything that differs between the two applications' screens. */
export interface RequisitionApp {
  key: 'sap' | 'oracle';
  name: string;
  buttons: { start: string; submit: string; list: string };
  /** Label on screen -> value to enter, in screen order. */
  fields: (item: RequisitionItem) => Record<string, string>;
  priceField: string;
  /** Group 1 is the requisition number. */
  confirmation: RegExp;
  awaitingApproval: string;
  signIn: { user: string; password: string; button: string };
}

/** 9 January 2027 with '/' becomes 09/01/2027. */
export function dayMonthYear(date: Date, separator: string): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return [two(date.getDate()), two(date.getMonth() + 1), date.getFullYear()].join(separator);
}
