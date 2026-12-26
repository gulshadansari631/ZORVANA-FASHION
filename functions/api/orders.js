import { verifyAdmin } from "../lib/admin-auth.js";
function base64Url(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  bytes.forEach(byte => binary += String.fromCharCode(byte));
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

async function getFirebaseAccessToken(serviceAccount) {
  const now = Math.floor(Date.now() / 1000);

  const header = base64Url(JSON.stringify({
    alg: "RS256",
    typ: "JWT"
  }));

  const claim = base64Url(JSON.stringify({
    iss: serviceAccount.client_email,
    scope: "https://www.googleapis.com/auth/firebase.messaging",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600
  }));

  const unsigned = `${header}.${claim}`;

  const pem = serviceAccount.private_key
    .replace(/-----BEGIN PRIVATE KEY-----/g, "")
    .replace(/-----END PRIVATE KEY-----/g, "")
    .replace(/\s/g, "");

  const binary = Uint8Array.from(
    atob(pem),
    char => char.charCodeAt(0)
  );

  const key = await crypto.subtle.importKey(
    "pkcs8",
    binary,
    {
      name: "RSASSA-PKCS1-v1_5",
      hash: "SHA-256"
    },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    new TextEncoder().encode(unsigned)
  );

  const signatureBase64 = btoa(
  String.fromCharCode(...new Uint8Array(signature))
).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");

const assertion = `${unsigned}.${signatureBase64}`;

  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion
    })
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error("Firebase access token failed");
  }

  return result.access_token;
}

async function notifyAdminNewOrder(env, orderIds, items) {
  try {
    if (!env.FIREBASE_SERVICE_ACCOUNT) return;

    const serviceAccount = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);

    const tokensResult = await env.DB.prepare(
      "SELECT token FROM admin_push_tokens"
    ).all();

    const tokens = (tokensResult.results || []).map(row => row.token);

    if (!tokens.length) return;

    const accessToken = await getFirebaseAccessToken(serviceAccount);
    const total = items.reduce((sum, item) => {
      const price = Number(String(item.price || "0").replace(/[^\d.]/g, ""));
      return sum + (Number.isFinite(price) ? price : 0);
    }, 0);

    for (const token of tokens) {
      const response = await fetch(
        `https://fcm.googleapis.com/v1/projects/${serviceAccount.project_id}/messages:send`,
        {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${accessToken}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            message: {
              token,
              data: {
                title: "New ZORVANA Order!",
                body: `Order #${orderIds.join(", #")} | Amount: ₹${total}`,
                url: "https://zorvana-fashion.pages.dev/admin.html"
              }
            }
          })
        }
      );

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));

        if (error.error?.details?.some(
          detail => detail.errorCode === "UNREGISTERED"
        )) {
          await env.DB.prepare(
            "DELETE FROM admin_push_tokens WHERE token = ?"
          ).bind(token).run();
        }
      }
    }
  } catch (error) {
    console.error("Admin push notification failed:", error);
  }
}
async function verifyCustomer(request, env) {
  const authHeader = request.headers.get("Authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";

  if (!token || !env.FIREBASE_API_KEY) return null;

  try {
    const response = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${env.FIREBASE_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: token })
      }
    );

    if (!response.ok) return null;
    const data = await response.json();
    return data.users?.[0]?.localId || null;
  } catch {
    return null;
  }
}


function clean(value, max = 500) {
  return String(value ?? "").trim().slice(0, max);
}

function getExpectedDelivery(orderDate) {
  if (!orderDate) return null;
  const parts = String(orderDate).slice(0, 10).split("-").map(Number);
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return null;

  const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  date.setUTCDate(date.getUTCDate() + 8);
  return date.toISOString().slice(0, 10);
}

async function saveOrder(env, customerUid, customer, item) {
  const columns = await env.DB.prepare(
    "PRAGMA table_info(orders)"
  ).all();

  const hasColor = (columns.results || []).some(c => c.name === "color");

  if (!hasColor) {
    await env.DB.prepare(
      "ALTER TABLE orders ADD COLUMN color TEXT"
    ).run();
  }

  const result = await env.DB.prepare(`
    INSERT INTO orders (
      product, size, customer_name, phone, address,
      state, district, pincode, payment, status,
      customer_uid, product_image, product_price, color
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Cash on Delivery',
      'PIN Verification Pending', ?, ?, ?, ?)
  `).bind(
    item.product,
    item.size,
    customer.name,
    customer.phone,
    customer.address,
    customer.state,
    customer.district,
    customer.pincode,
    customerUid,
    item.image,
    item.price,
    item.color
  ).run();

  const orderId = result.meta.last_row_id;

  await env.DB.prepare(`
    INSERT INTO order_tracking (order_id, status)
    VALUES (?, 'PIN Verification Pending')
  `).bind(orderId).run();

  return orderId;
}

export async function onRequest(context) {
  const { request, env } = context;

  if (!env.DB) {
    return Response.json({ error: "Database binding DB is missing" }, { status: 500 });
  }

  if (request.method === "POST") {
    try {
      const customerUid = await verifyCustomer(request, env);

      if (!customerUid) {
        return Response.json({ error: "Please login first" }, { status: 401 });
      }

      const form = await request.formData();

      const customer = {
        name: clean(form.get("customer_name"), 120),
        phone: clean(form.get("phone"), 10),
        address: clean(form.get("address"), 500),
        state: clean(form.get("state"), 100),
        district: clean(form.get("district"), 100),
        pincode: clean(form.get("pincode"), 6)
      };

      if (
        !customer.name ||
        !/^[0-9]{10}$/.test(customer.phone) ||
        !customer.address ||
        !customer.state ||
        !customer.district ||
        !/^[0-9]{6}$/.test(customer.pincode)
      ) {
        return Response.json({ error: "Please enter valid delivery details." }, { status: 400 });
      }

      let items = [];
      const itemsText = form.get("items");

      if (itemsText) {
        try {
          items = JSON.parse(String(itemsText));
        } catch {
          return Response.json({ error: "Invalid cart items." }, { status: 400 });
        }
      }

      if (!Array.isArray(items) || items.length === 0) {
        items = [{
          product: form.get("product"),
          size: form.get("size"),
          image: form.get("product_image"),
          price: form.get("product_price"),
          color: form.get("color"),
        }];
      }

      if (items.length > 30) {
        return Response.json({ error: "Maximum 30 cart items allowed." }, { status: 400 });
      }

      const cleanItems = [];

      for (const item of items) {
        const product = clean(item.product || item.name, 200);
        const size = clean(item.size || "Not selected", 30);
        const image = clean(item.image || item.product_image, 1000);
        const price = clean(item.price || item.product_price, 50);
const color = clean(item.color || "Not selected", 50);
        if (!product) {
          return Response.json({ error: "A cart item has no product name." }, { status: 400 });
        }

        cleanItems.push({
          product,
          size,
          image: image || null,
          price: price || null,
          color
        });
      }

      const orderIds = [];

      for (const item of cleanItems) {
        const orderId = await saveOrder(env, customerUid, customer, item);
        orderIds.push(orderId);
      }
      await notifyAdminNewOrder(env, orderIds, cleanItems);

      return Response.json({
        success: true,
        message: "Order placed successfully.",
        order_ids: orderIds,
        payment: "Cash on Delivery"
      });

    } catch (error) {
      return Response.json({ error: "Order save failed: " + error.message }, { status: 500 });
    }
  }

  if (request.method === "GET") {
    try {
      let result;

      if (await verifyAdmin(request, env)) {
        result = await env.DB.prepare("SELECT * FROM orders ORDER BY id DESC").all();
      } else {
        const customerUid = await verifyCustomer(request, env);

        if (!customerUid) {
          return Response.json({ error: "Unauthorized. Please login." }, { status: 401 });
        }

        result = await env.DB.prepare(`
          SELECT * FROM orders
          WHERE customer_uid = ?
          ORDER BY id DESC
        `).bind(customerUid).all();
      }

      const orders = result.results || [];

      for (const order of orders) {
        const history = await env.DB.prepare(`
          SELECT status, updated_at
          FROM order_tracking
          WHERE order_id = ?
          ORDER BY id ASC
        `).bind(order.id).all();

        order.tracking = history.results || [];
        order.order_date = order.tracking[0]?.updated_at || null;
        order.expected_delivery = getExpectedDelivery(order.order_date);
      }

      return Response.json(orders);

    } catch (error) {
      return Response.json({ error: "Could not load orders: " + error.message }, { status: 500 });
    }
  }

  if (request.method === "PATCH") {
    try {
      const body = await request.json();
const isAdmin = body.return_reason !== undefined
  ? false
  : await verifyAdmin(request, env);
const customerUid = isAdmin ? null : await verifyCustomer(request, env);
const id = Number(body.id);

if (customerUid) {
        
        if (body.return_reason !== undefined) {
          const returnReason = clean(body.return_reason, 300);

          if (!Number.isInteger(id) || id <= 0 || !returnReason) {
            return Response.json(
              { error: "Invalid order ID or return reason." },
              { status: 400 }
            );
          }

          const orderResult = await env.DB.prepare(`
            SELECT id, status FROM orders
            WHERE id = ? AND customer_uid = ?
          `).bind(id, customerUid).first();

          if (!orderResult) {
            return Response.json({ error: "Order not found." }, { status: 404 });
          }

          if (orderResult.status !== "Delivered") {
            return Response.json(
              { error: "Only delivered orders can be returned." },
              { status: 400 }
            );
          }

          const delivered = await env.DB.prepare(`
            SELECT updated_at FROM order_tracking
            WHERE order_id = ? AND status = 'Delivered'
            ORDER BY id DESC LIMIT 1
          `).bind(id).first();

          const deliveredTime = delivered?.updated_at
            ? Date.parse(delivered.updated_at)
            : NaN;

          if (!Number.isFinite(deliveredTime) ||
              Date.now() - deliveredTime > 48 * 60 * 60 * 1000 ||
              Date.now() < deliveredTime) {
            return Response.json(
              { error: "Return is available only within 2 days of delivery." },
              { status: 400 }
            );
          }

          const columns = await env.DB.prepare(
            "PRAGMA table_info(orders)"
          ).all();

          const names = (columns.results || []).map(c => c.name);

          if (!names.includes("return_reason")) {
            await env.DB.prepare(
              "ALTER TABLE orders ADD COLUMN return_reason TEXT"
            ).run();
          }

          if (!names.includes("return_requested_at")) {
            await env.DB.prepare(
              "ALTER TABLE orders ADD COLUMN return_requested_at TEXT"
            ).run();
          }

          const requestedAt = new Date().toISOString();

          const result = await env.DB.prepare(`
            UPDATE orders
            SET status = 'Return Requested',
                return_reason = ?,
                return_requested_at = ?
            WHERE id = ? AND customer_uid = ? AND status = 'Delivered'
          `).bind(returnReason, requestedAt, id, customerUid).run();

          if (!result.meta.changes) {
            return Response.json(
              { error: "Return request could not be submitted." },
              { status: 400 }
            );
          }

          await env.DB.prepare(`
            INSERT INTO order_tracking (order_id, status)
            VALUES (?, 'Return Requested')
          `).bind(id).run();

          return Response.json({
            success: true,
            message: "Return request submitted. Awaiting admin approval."
          });
        }

        const reason = clean(body.cancel_reason, 300);

        if (!Number.isInteger(id) || id <= 0 || !reason) {
          return Response.json({ error: "Invalid order ID or cancellation reason." }, { status: 400 });
        }

        const columns = await env.DB.prepare("PRAGMA table_info(orders)").all();
        const hasCancelReason = (columns.results || []).some(c => c.name === "cancel_reason");

        if (!hasCancelReason) {
          await env.DB.prepare("ALTER TABLE orders ADD COLUMN cancel_reason TEXT").run();
        }

        const result = await env.DB.prepare(`
          UPDATE orders
          SET status = 'Cancelled', cancel_reason = ?
          WHERE id = ? AND customer_uid = ?
AND status IN ('PIN Verification Pending', 'Pending', 'Confirmed')
        `).bind(reason, id, customerUid).run();

        if (!result.meta.changes) {
          return Response.json({ error: "This order can no longer be cancelled." }, { status: 400 });
        }

        await env.DB.prepare(`
          INSERT INTO order_tracking (order_id, status)
          VALUES (?, 'Cancelled')
        `).bind(id).run();

        return Response.json({ success: true, message: "Order cancelled successfully" });
      }

    if (!isAdmin) {
  return Response.json({ error: "Unauthorized" }, { status: 401 });
}

            const body = await request.json();
      const id = Number(body.id);

      if (!Number.isInteger(id) || id <= 0) {
        return Response.json({ error: "Invalid order ID" }, { status: 400 });
      }

      const columns = await env.DB.prepare(
        "PRAGMA table_info(orders)"
      ).all();

      const hasPinColumn = (columns.results || []).some(
        c => c.name === "pin_check_status"
      );

      if (!hasPinColumn) {
        await env.DB.prepare(
          "ALTER TABLE orders ADD COLUMN pin_check_status TEXT DEFAULT 'Not Checked'"
        ).run();
      }

      if (body.pin_check_status) {
        if (!["Available", "Unavailable"].includes(body.pin_check_status)) {
          return Response.json({ error: "Invalid PIN status" }, { status: 400 });
        }

        const result = await env.DB.prepare(`
          UPDATE orders
          SET pin_check_status = ?
          WHERE id = ?
        `).bind(body.pin_check_status, id).run();

        if (!result.meta.changes) {
          return Response.json({ error: "Order not found" }, { status: 404 });
        }

        return Response.json({
          success: true,
          message: "PIN verification updated"
        });
      }

  
      const allowedStatuses = [
        "Confirmed",
        "Shipped",
        "Out for Delivery",
        "Delivered",
        "Cancelled",
        "Return Approved",
        "Return Rejected"
      ];
    

      if (!allowedStatuses.includes(body.status)) {
        return Response.json({ error: "Invalid order status" }, { status: 400 });
      }

      if (body.status === "Return Approved" || body.status === "Return Rejected") {
        const returnOrder = await env.DB.prepare(`
          SELECT status FROM orders WHERE id = ?
        `).bind(id).first();

        if (!returnOrder || returnOrder.status !== "Return Requested") {
          return Response.json({
            error: "Only pending return requests can be approved or rejected."
          }, { status: 400 });
        }
      }

      if (body.status === "Confirmed") {
        const order = await env.DB.prepare(`
          SELECT pin_check_status FROM orders WHERE id = ?
        `).bind(id).first();

        if (!order || order.pin_check_status !== "Available") {
          return Response.json({
            error: "First verify PIN code as Available."
          }, { status: 400 });
        }
      }

      const result = await env.DB.prepare(`
        UPDATE orders SET status = ? WHERE id = ?
      `).bind(body.status, id).run();

      if (!result.meta.changes) {
        return Response.json({ error: "Order not found" }, { status: 404 });
      }

      await env.DB.prepare(`
        INSERT INTO order_tracking (order_id, status)
        VALUES (?, ?)
      `).bind(id, body.status).run();

      return Response.json({
        success: true,
        message: "Order status updated"
      });

    } catch (error) {
      return Response.json({ error: "Update failed: " + error.message }, { status: 500 });
    }
  }
  if (request.method === "DELETE") {
    if (!await verifyAdmin(request, env)) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
      await env.DB.batch([
        env.DB.prepare("DELETE FROM order_tracking"),
        env.DB.prepare("DELETE FROM orders"),
        env.DB.prepare("DELETE FROM sqlite_sequence WHERE name = 'orders'")
      ]);

      return Response.json({
        success: true,
        message: "All old orders cleared. New numbering starts from 1."
      });
    } catch (error) {
      return Response.json({
        error: "Could not clear orders: " + error.message
      }, { status: 500 });
    }
  }
  return new Response("Method not allowed", { status: 405 });
}
