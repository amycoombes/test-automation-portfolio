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

const two = (n: number) => String(n).padStart(2, '0');
const date = (d: Date, separator: string) =>
  [two(d.getDate()), two(d.getMonth() + 1), d.getFullYear()].join(separator);

// Labels and messages are starting points. Confirm them on your own system:
// they vary by release, configuration and language.
export const SAP: RequisitionApp = {
  key: 'sap',
  name: 'SAP',
  buttons: { start: 'Create Own Item', submit: 'Order', list: 'My Purchase Requisitions' },
  fields: (item) => ({
    Description: item.description,
    'Material Group': 'L001',
    Quantity: String(item.quantity),
    Unit: 'EA',
    'Valuation Price': item.unitPrice.toFixed(2),
    Currency: item.currency,
    'Delivery Date': date(item.deliveryDate, '.'),
    Plant: '1010',
  }),
  priceField: 'Valuation Price',
  confirmation: /Purchase requisition (\d{8,10}) created/,
  awaitingApproval: 'In Approval',
  signIn: { user: 'User', password: 'Password', button: 'Log On' },
};

export const ORACLE: RequisitionApp = {
  key: 'oracle',
  name: 'Oracle Fusion',
  buttons: { start: 'Create Noncatalog Request', submit: 'Submit', list: 'My Recent Requisitions' },
  fields: (item) => ({
    'Item Description': item.description,
    'Item Type': 'Goods',
    'Category Name': 'Office Equipment',
    Quantity: String(item.quantity),
    UOM: 'Each',
    Price: item.unitPrice.toFixed(2),
    Currency: item.currency,
    'Requested Delivery Date': date(item.deliveryDate, '/'),
  }),
  priceField: 'Price',
  confirmation: /Requisition ([A-Z0-9-]*\d+) submitted/,
  awaitingApproval: 'Pending Approval',
  signIn: { user: 'User ID', password: 'Password', button: 'Sign In' },
};
