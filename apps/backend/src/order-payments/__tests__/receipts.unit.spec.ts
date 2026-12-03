import { handle as submit } from "../submit-receipt";
import { handle as approve } from "../approve-receipt";
import { sendReceipt } from "../shared";
import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
} from "@medusajs/framework/utils";
import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http";
import { capturePaymentWorkflow } from "@medusajs/medusa/core-flows";

jest.mock("@medusajs/medusa/core-flows", () => ({
  capturePaymentWorkflow: jest.fn(),
}));
const image =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a2ioAAAAASUVORK5CYII=";
function fixture(status = "awaiting_payment", customer = "customer_1") {
  const order = {
    id: "order_1",
    customer_id: customer,
    status: "pending",
    metadata: {
      bank_payment_status: status,
      receipt_file_id: status === "awaiting_payment" ? undefined : "file_1",
      tracking_code: "12345",
    },
    payment_collections: [
      {
        payments: [
          { id: "pay_1", provider_id: "pp_system_default", captured_at: null },
        ],
      },
    ],
  };
  const files = {
    createFiles: jest.fn().mockResolvedValue({ id: "file_1" }),
    deleteFiles: jest.fn(),
    getAsBuffer: jest.fn().mockResolvedValue(Buffer.from("receipt")),
  };
  const orders = { updateOrders: jest.fn().mockResolvedValue({}) };
  const graph = jest.fn().mockResolvedValue({ data: [order] });
  const services = {
    [ContainerRegistrationKeys.QUERY]: { graph },
    [Modules.FILE]: files,
    [Modules.ORDER]: orders,
    [Modules.LOCKING]: {
      execute: (_key: string, work: () => Promise<unknown>) => work(),
    },
  };
  const req = {
    params: { id: "order_1" },
    auth_context: { actor_id: "customer_1" },
    body: { image, tracking_code: " 12345 " },
    scope: { resolve: (key: string) => services[key] },
  } as unknown as AuthenticatedMedusaRequest<{
    image: string;
    tracking_code: string;
  }>;
  const res = {
    json: jest.fn(),
    setHeader: jest.fn(),
    send: jest.fn(),
  } as unknown as MedusaResponse;
  const capture = jest.fn().mockResolvedValue({});
  (capturePaymentWorkflow as unknown as jest.Mock).mockReturnValue({
    run: capture,
  });
  return { req, res, order, files, orders, graph, capture };
}
describe("bank receipt authorization and transitions", () => {
  test("another customer cannot submit or read a receipt", async () => {
    const f = fixture("awaiting_payment", "customer_2");
    await expect(submit(f.req, f.res)).rejects.toThrow();
    await expect(
      sendReceipt(f.req.scope, "order_1", f.res, "customer_1")
    ).rejects.toThrow();
    expect(f.files.createFiles).not.toHaveBeenCalled();
    expect(f.files.getAsBuffer).not.toHaveBeenCalled();
  });
  test.each(["awaiting_approval", "paid", "no_payment_required"])(
    "cannot replace a receipt in %s",
    async (status) => {
      const f = fixture(status);
      await expect(submit(f.req, f.res)).rejects.toThrow();
      expect(f.files.createFiles).not.toHaveBeenCalled();
    }
  );
  test("rejects disguised files and missing tracking codes", async () => {
    const f = fixture();
    f.req.body.image = "data:image/png;base64,SGVsbG8gd29ybGQh";
    await expect(submit(f.req, f.res)).rejects.toThrow();
    f.req.body.image = image;
    f.req.body.tracking_code = " ";
    await expect(submit(f.req, f.res)).rejects.toThrow();
    expect(f.files.createFiles).not.toHaveBeenCalled();
  });
  test("uploads privately and moves to awaiting approval without capture", async () => {
    const f = fixture();
    await submit(f.req, f.res);
    expect(f.files.createFiles).toHaveBeenCalledWith(
      expect.objectContaining({ access: "private" })
    );
    expect(f.orders.updateOrders).toHaveBeenCalledWith("order_1", {
      metadata: expect.objectContaining({
        bank_payment_status: "awaiting_approval",
        tracking_code: "12345",
        receipt_file_id: "file_1",
      }),
    });
    expect(f.capture).not.toHaveBeenCalled();
  });
  test("removes the upload if persisting receipt metadata fails", async () => {
    const f = fixture();
    f.orders.updateOrders.mockRejectedValue(
      new MedusaError(MedusaError.Types.INVALID_DATA, "storage failure")
    );
    await expect(submit(f.req, f.res)).rejects.toThrow("storage failure");
    expect(f.files.deleteFiles).toHaveBeenCalledWith("file_1");
  });
  test("captures on approval and records reviewer", async () => {
    const f = fixture("awaiting_approval");
    await approve(f.req, f.res);
    expect(f.capture).toHaveBeenCalledWith({ input: { payment_id: "pay_1" } });
    expect(f.orders.updateOrders).toHaveBeenCalledWith("order_1", {
      metadata: expect.objectContaining({
        bank_payment_status: "paid",
        receipt_approved_by: "customer_1",
      }),
    });
  });
  test("failed capture leaves the receipt awaiting approval", async () => {
    const f = fixture("awaiting_approval");
    f.capture.mockRejectedValue(
      new MedusaError(MedusaError.Types.INVALID_DATA, "capture failure")
    );
    await expect(approve(f.req, f.res)).rejects.toThrow("capture failure");
    expect(f.orders.updateOrders).not.toHaveBeenCalled();
  });
  test("approval is idempotent and rejects missing receipts", async () => {
    const paid = fixture("paid");
    await approve(paid.req, paid.res);
    expect(paid.capture).not.toHaveBeenCalled();
    const unpaid = fixture();
    await expect(approve(unpaid.req, unpaid.res)).rejects.toThrow();
    expect(unpaid.capture).not.toHaveBeenCalled();
  });
});
