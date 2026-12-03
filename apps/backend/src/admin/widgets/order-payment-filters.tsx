import { defineWidgetConfig } from "@medusajs/admin-sdk";
import BankOrders from "../components/bank-orders";
const OrderPaymentFilters = () => <BankOrders embedded />;
export const config = defineWidgetConfig({ zone: "order.list.before" });
export default OrderPaymentFilters;
