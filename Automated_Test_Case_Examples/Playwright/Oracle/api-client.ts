import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { RequisitionItem } from '../shared/test-data.ts';
import { mustSucceed, type RequisitionApi, type SavedRequisition } from '../shared/requisition-api.ts';

const RESOURCE = '/fscmRestApi/resources/11.13.18.05/purchaseRequisitions';

/** Oracle Fusion Cloud Procurement purchase requisitions (REST). */
export class OracleRequisitionApi implements RequisitionApi {
  readonly request: APIRequestContext;
  readonly preparerEmail: string;
  readonly businessUnit: string;

  constructor(request: APIRequestContext, preparerEmail: string, businessUnit: string) {
    this.request = request;
    this.preparerEmail = preparerEmail;
    this.businessUnit = businessUnit;
  }

  async create(item: RequisitionItem): Promise<APIResponse> {
    return this.request.post(RESOURCE, {
      headers: { 'Content-Type': 'application/vnd.oracle.adf.resourceitem+json' },
      data: JSON.stringify({
        RequisitioningBU: this.businessUnit,
        PreparerEmail: this.preparerEmail,
        ExternallyManagedFlag: false,
        Description: item.description,
        lines: [
          {
            LineNumber: 1,
            LineTypeCode: 'Goods',
            ItemDescription: item.description,
            CategoryName: 'Office Equipment',
            Quantity: item.quantity,
            UOM: 'Each',
            Price: item.unitPrice,
            CurrencyCode: item.currency,
            DestinationTypeCode: 'EXPENSE',
            RequesterEmail: this.preparerEmail,
            RequestedDeliveryDate: item.deliveryDate.toISOString().slice(0, 10),
            distributions: [{ DistributionNumber: 1, Quantity: item.quantity }],
          },
        ],
      }),
    });
  }

  /** Oracle creates the requisition as Incomplete. Submitting it for approval is a second call. */
  async raise(item: RequisitionItem): Promise<string> {
    const created = await mustSucceed(await this.create(item), 'Creating the Oracle requisition');
    await mustSucceed(
      await this.request.post(`${RESOURCE}/${created.RequisitionHeaderId}`, {
        headers: { 'Content-Type': 'application/vnd.oracle.adf.action+json' },
        data: JSON.stringify({ name: 'submitRequisition', parameters: [] }),
      }),
      `Submitting Oracle requisition ${created.Requisition}`,
    );
    return created.Requisition;
  }

  async read(requisitionNumber: string): Promise<SavedRequisition> {
    const response = await this.request.get(RESOURCE, {
      params: { q: `Requisition=${requisitionNumber}`, expand: 'lines' },
    });
    const { items } = await mustSucceed(response, `Reading Oracle requisition ${requisitionNumber}`);
    if (items.length !== 1) throw new Error(`Expected one requisition ${requisitionNumber}, found ${items.length}`);
    const [header] = items;
    // Expanded children come back as a list, or as { items: [...] } in newer framework versions.
    const [line] = header.lines.items ?? header.lines;
    return {
      number: header.Requisition,
      description: line.ItemDescription,
      quantity: Number(line.Quantity),
      unitPrice: Number(line.Price),
      currency: line.CurrencyCode,
      status: header.DocumentStatusCode,
    };
  }
}
