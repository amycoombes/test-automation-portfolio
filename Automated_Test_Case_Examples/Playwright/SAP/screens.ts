import { dayMonthYear, type RequisitionApp } from '../shared/requisition-app.ts';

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
    'Delivery Date': dayMonthYear(item.deliveryDate, '.'),
    Plant: '1010',
  }),
  priceField: 'Valuation Price',
  confirmation: /Purchase requisition (\d{8,10}) created/,
  awaitingApproval: 'In Approval',
  signIn: { user: 'User', password: 'Password', button: 'Log On' },
};
