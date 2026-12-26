
import { verifyAdmin } from "../lib/admin-auth.js";

async function ensureBannerTable(db) {
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS banners (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      subtitle TEXT DEFAULT '',
      image_url TEXT DEFAULT '',
      button_text TEXT DEFAULT '',
      button_link TEXT DEFAULT '',
      active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `).run();
}

function clean(value, max = 500) {
  return String(value ?? "").trim().slice(0, max);
}

function validLink(value) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export async function onRequest({ request, env }) {
  if (!env.DB) {
    return Response.json({ error: "Database not configured" }, { status: 500 });
  }

  try {
    await ensureBannerTable(env.DB);

    const url = new URL(request.url);

    // PUBLIC: Homepage banners
    if (request.method === "GET" && url.searchParams.get("admin") !== "1") {
      const result = await env.DB.prepare(`
        SELECT id, title, subtitle, image_url, button_text,
               button_link, sort_order
        FROM banners
        WHERE active = 1
        ORDER BY sort_order ASC, id DESC
      `).all();

      return Response.json(result.results || [], {
        headers: { "Cache-Control": "no-store" }
      });
    }

    // ADMIN: Verify access for all management actions
    if (!(await verifyAdmin(request, env))) {
      return Response.json({ error: "Admin access denied" }, { status: 403 });
    }

    // ADMIN: Get all banners
    if (request.method === "GET") {
      const result = await env.DB.prepare(`
        SELECT * FROM banners
        ORDER BY sort_order ASC, id DESC
      `).all();

      return Response.json(result.results || []);
    }

    // ADMIN: Add banner
    if (request.method === "POST") {
      const body = await request.json();

      const title = clean(body.title, 150);
      const subtitle = clean(body.subtitle, 500);
      const image_url = clean(body.image_url, 2000);
      const button_text = clean(body.button_text, 60);
      const button_link = clean(body.button_link, 1000);
      const active = body.active === false || body.active === 0 ? 0 : 1;
      const sort_order = Number(body.sort_order || 0);

      if (!title) {
        return Response.json({ error: "Banner title required" }, { status: 400 });
      }

      if (!validLink(image_url) || !validLink(button_link)) {
        return Response.json({ error: "Invalid image or button URL" }, { status: 400 });
      }

      if (!Number.isInteger(sort_order)) {
        return Response.json({ error: "Invalid banner order" }, { status: 400 });
      }

      await env.DB.prepare(`
        INSERT INTO banners
        (title, subtitle, image_url, button_text, button_link, active, sort_order)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).bind(
        title, subtitle, image_url, button_text,
        button_link, active, sort_order
      ).run();

      return Response.json({ success: true, message: "Banner added" });
    }

    // ADMIN: Update banner
    if (request.method === "PUT") {
      const body = await request.json();
      const id = Number(body.id);

      if (!Number.isInteger(id) || id <= 0) {
        return Response.json({ error: "Valid banner ID required" }, { status: 400 });
      }

      const title = clean(body.title, 150);
      const subtitle = clean(body.subtitle, 500);
      const image_url = clean(body.image_url, 2000);
      const button_text = clean(body.button_text, 60);
      const button_link = clean(body.button_link, 1000);
      const active = body.active === false || body.active === 0 ? 0 : 1;
      const sort_order = Number(body.sort_order || 0);

      if (!title || !validLink(image_url) || !validLink(button_link) ||
          !Number.isInteger(sort_order)) {
        return Response.json({ error: "Invalid banner details" }, { status: 400 });
      }

      const result = await env.DB.prepare(`
        UPDATE banners SET
          title = ?, subtitle = ?, image_url = ?,
          button_text = ?, button_link = ?, active = ?,
          sort_order = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).bind(
        title, subtitle, image_url, button_text,
        button_link, active, sort_order, id
      ).run();

      if (!result.meta?.changes) {
        return Response.json({ error: "Banner not found" }, { status: 404 });
      }

      return Response.json({ success: true, message: "Banner updated" });
    }

    // ADMIN: Delete banner
    if (request.method === "DELETE") {
      const id = Number(url.searchParams.get("id"));

      if (!Number.isInteger(id) || id <= 0) {
        return Response.json({ error: "Valid banner ID required" }, { status: 400 });
      }

      const result = await env.DB.prepare(
        "DELETE FROM banners WHERE id = ?"
      ).bind(id).run();

      if (!result.meta?.changes) {
        return Response.json({ error: "Banner not found" }, { status: 404 });
      }

      return Response.json({ success: true, message: "Banner deleted" });
    }

    return Response.json({ error: "Method not allowed" }, { status: 405 });

  } catch (error) {
    console.error("BANNER_API_ERROR", error);
    return Response.json({ error: "Banner request failed" }, { status: 500 });
  }
}
