async function getCustomer(request, env) {
  const auth = request.headers.get("Authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";

  if (!token || !env.FIREBASE_API_KEY) return null;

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
  const user = data.users?.[0];

  return user?.localId ? {
    uid: user.localId,
    name: user.displayName || "Customer"
  } : null;
}

export async function onRequest({ request, env }) {
  if (!env.DB) {
    return Response.json({ error: "Database missing" }, { status: 500 });
  }

  try {
    await env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS product_reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        product_name TEXT NOT NULL,
        customer_uid TEXT NOT NULL,
        customer_name TEXT NOT NULL,
        rating INTEGER NOT NULL,
        comment TEXT DEFAULT '',
        photo_url TEXT DEFAULT '',
        status TEXT DEFAULT 'pending',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(product_name, customer_uid)
      )
    `).run();

    
    if (request.method === "GET") {
      const url = new URL(request.url);
      const product = url.searchParams.get("product");

      if (url.searchParams.get("summary") === "1") {
        const result = await env.DB.prepare(`
          SELECT product_name, ROUND(AVG(rating), 1) AS average, COUNT(*) AS total
          FROM product_reviews
          WHERE status = 'approved'
          GROUP BY product_name
        `).all();

        return Response.json(result.results || []);
      }

      if (!product) {
        return Response.json({ error: "Product required" }, { status: 400 });
      }

      const result = await env.DB.prepare(`
        SELECT customer_name, rating, comment, photo_url, created_at
        FROM product_reviews
        WHERE product_name = ? AND status = 'approved'
        ORDER BY id DESC
      `).bind(product).all();

      return Response.json(result.results || []);
    }


    if (request.method === "POST") {
      const customer = await getCustomer(request, env);

      if (!customer) {
        return Response.json({ error: "Please login first" }, { status: 401 });
      }

      const body = await request.json();
      const product = String(body.product_name || "").trim().slice(0, 200);
      const rating = Number(body.rating);
      const comment = String(body.comment || "").trim().slice(0, 1000);

      if (!product || !Number.isInteger(rating) || rating < 1 || rating > 5) {
        return Response.json({ error: "Invalid review details" }, { status: 400 });
      }

      const order = await env.DB.prepare(`
        SELECT id FROM orders
        WHERE customer_uid = ?
          AND product = ?
          AND status = 'Delivered'
        LIMIT 1
      `).bind(customer.uid, product).first();

      if (!order) {
        return Response.json({
          error: "Only customers with a delivered order can review this product."
        }, { status: 403 });
      }

      try {
        await env.DB.prepare(`
          INSERT INTO product_reviews
          (product_name, customer_uid, customer_name, rating, comment, status)
          VALUES (?, ?, ?, ?, ?, 'approved')
        `).bind(
          product,
          customer.uid,
          customer.name,
          rating,
          comment
        ).run();
      } catch (error) {
        return Response.json({
          error: "You have already reviewed this product."
        }, { status: 409 });
      }

      return Response.json({
        success: true,
        message: "Review submitted for admin approval."
      });
    }

    return Response.json({ error: "Method not allowed" }, { status: 405 });

  } catch (error) {
    return Response.json({ error: "Review request failed: " + error.message }, { status: 500 });
  }
}
