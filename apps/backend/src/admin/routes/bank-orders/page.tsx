import { defineRouteConfig } from "@medusajs/admin-sdk";
import BankOrders from "../../components/bank-orders";
const BankOrdersPage = () => <BankOrders />;
export const config = defineRouteConfig({ label: "بررسی و تحویل سفارش‌ها" });
export default BankOrdersPage;
