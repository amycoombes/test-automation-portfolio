import { dayMonthYear, type RequisitionApp } from '../shared/requisition-app.ts';

// Labels and messages are starting points. Confirm them on your own system:
// they vary by release, configuration and language.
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
    'Requested Delivery Date': dayMonthYear(item.deliveryDate, '/'),
  }),
  priceField: 'Price',
  confirmation: /Requisition ([A-Z0-9-]*\d+) submitted/,
  awaitingApproval: 'Pending Approval',
  signIn: { user: 'User ID', password: 'Password', button: 'Sign In' },
};
