
import products from "./functions/api/products.js";
import orders from "./functions/api/orders.js";
import addresses from "./functions/api/addresses.js";
import pincode from "./functions/api/pincode.js";

import adminLogin from "./functions/api/admin/login.js";
import adminAccess from "./functions/api/admin/access/index.js";
import adAccess from "./functions/api/adaccess/index.js";
import adminPushToken from "./functions/api/admin/push-token.js";
import adminPasswordReset from "./functions/api/admin/password-reset.js";

import deliveryAssign from "./functions/api/delivery/assign.js";
import deliveryBoys from "./functions/api/delivery/boys.js";
import deliveryLogin from "./functions/api/delivery/login.js";
import deliveryOrders from "./functions/api/delivery/orders.js";
import deliveryProfile from "./functions/api/delivery/profile.js";

const routes = {
  "/api/products": products,
  "/api/orders": orders,
  "/api/addresses": addresses,
  "/api/pincode": pincode,

  "/api/admin/login": adminLogin,
  "/api/admin/access": adminAccess,
  "/api/adaccess": adAccess,
  "/api/admin/push-token": adminPushToken,
  "/api/admin/password-reset": adminPasswordReset,

  "/api/delivery/assign": deliveryAssign,
  "/api/delivery/boys": deliveryBoys,
  "/api/delivery/login": deliveryLogin,
  "/api/delivery/orders": deliveryOrders,
  "/api/delivery/profile": deliveryProfile
};

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path =
      url.pathname.length > 1
        ? url.pathname.replace(/\/+$/, "")
        : url.pathname;

    const route = routes[path];

    if (route) {
      const methodHandler =
        route[`onRequest${request.method[0] + request.method.slice(1).toLowerCase()}`];

      const handler = methodHandler || route.onRequest;

      if (!handler) {
        return new Response("Method not allowed", {
          status: 405,
          headers: { Allow: "GET, POST, PUT, PATCH, DELETE, OPTIONS" }
        });
      }

      try {
        return await handler({
          request,
          env,
          params: {},
          waitUntil: promise => ctx.waitUntil(promise),
          passThroughOnException: () => ctx.passThroughOnException()
        });
      } catch (error) {
        console.error("API Worker Error:", error);
        return Response.json(
          { error: "Internal server error" },
          { status: 500 }
        );
      }
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response("Website assets are not configured", {
      status: 404
    });
  }
};
