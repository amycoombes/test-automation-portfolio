import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { RequisitionItem } from '../shared/test-data.ts';
import { mustSucceed, type RequisitionApi, type SavedRequisition } from '../shared/requisition-api.ts';

const SERVICE = '/sap/opu/odata/sap/API_PURCHASEREQ_PROCESS_SRV';

/** SAP S/4HANA purchase requisition service (OData V2). */
export class SapRequisitionApi implements RequisitionApi {
  readonly request: APIRequestContext;

  constructor(request: APIRequestContext) {
    this.request = request;
  }

  /** SAP rejects changes without this token. The matching cookie is kept by the request context. */
  async csrfToken(): Promise<string> {
    const response = await this.request.get(`${SERVICE}/`, { headers: { 'x-csrf-token': 'Fetch' } });
    const token = response.headers()['x-csrf-token'];
    if (!response.ok() || !token) throw new Error(`No CSRF token returned (${response.status()})`);
    return token;
  }

  async create(item: RequisitionItem, token?: string): Promise<APIResponse> {
    return this.request.post(`${SERVICE}/A_PurchaseRequisitionHeader`, {
      headers: { Accept: 'application/json', 'x-csrf-token': token ?? (await this.csrfToken()) },
      data: {
        PurReqnDescription: item.description,
        to_PurchaseReqnItem: {
          results: [
            {
              PurchaseRequisitionType: 'NB',
              PurchaseRequisitionItemText: item.description,
              AccountAssignmentCategory: 'U',
              MaterialGroup: 'L001',
              RequestedQuantity: String(item.quantity),
              BaseUnit: 'EA',
              PurchaseRequisitionPrice: item.unitPrice.toFixed(2),
              PurReqnItemCurrency: item.currency,
              DeliveryDate: `/Date(${Date.parse(item.deliveryDate.toISOString().slice(0, 10))})/`,
              Plant: '1010',
              CompanyCode: '1010',
              to_PurchaseReqnAcctAssgmt: { results: [{}] },
            },
          ],
        },
      },
    });
  }

  async raise(item: RequisitionItem): Promise<string> {
    const body = await mustSucceed(await this.create(item), 'Creating the SAP requisition');
    return body.d.PurchaseRequisition;
  }

  async read(requisitionNumber: string): Promise<SavedRequisition> {
    const response = await this.request.get(
      `${SERVICE}/A_PurchaseRequisitionHeader('${encodeURIComponent(requisitionNumber)}')`,
      { params: { $expand: 'to_PurchaseReqnItem', $format: 'json' } },
    );
    const { d } = await mustSucceed(response, `Reading SAP requisition ${requisitionNumber}`);
    const line = d.to_PurchaseReqnItem.results[0];
    return {
      number: d.PurchaseRequisition,
      description: line.PurchaseRequisitionItemText,
      quantity: Number(line.RequestedQuantity),
      unitPrice: Number(line.PurchaseRequisitionPrice),
      currency: line.PurReqnItemCurrency,
    };
  }
}
