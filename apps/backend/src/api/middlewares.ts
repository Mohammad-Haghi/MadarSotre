import { authenticate, defineMiddlewares } from "@medusajs/framework/http";
export default defineMiddlewares({
  routes: [
    {
      matcher: "/store/pickup-orders*",
      middlewares: [authenticate("customer", ["session", "bearer"])],
    },
    {
      matcher: "/store/order-payments*",
      middlewares: [authenticate("customer", ["session", "bearer"])],
      bodyParser: { sizeLimit: "8mb" },
    },
  ],
});
