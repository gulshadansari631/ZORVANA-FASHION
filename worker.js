
import * as products from "./functions/api/products.js";
import * as orders from "./functions/api/orders.js";
import * as addresses from "./functions/api/addresses.js";
import * as pincode from "./functions/api/pincode.js";

import * as adminLogin from "./functions/api/admin/login.js";
import * as adminAccess from "./functions/api/admin/access/index.js";
import * as adAccess from "./functions/api/adaccess/index.js";
import * as adminPushToken from "./functions/api/admin/push-token.js";
import * as adminPasswordReset from "./functions/api/admin/password-reset.js";

import * as deliveryAssign from "./functions/api/delivery/assign.js";
import * as deliveryBoys from "./functions/api/delivery/boys.js";
import * as deliveryLogin from "./functions/api/delivery/login.js";
import * as deliveryOrders from "./functions/api/delivery/orders.js";
import * as deliveryProfile from "./functions/api/delivery/profile.js";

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
    const path = url.pathname.replace(/\/+$/, "") || "/";
    const route = routes[path];

    if (route) {
      const handler =
        route[`onRequest${request.method[0]}${request.method.slice(1).toLowerCase()}`] ||
        route.onRequest;

      if (!handler) {
        return new Response("Method not allowed", { status: 405 });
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
