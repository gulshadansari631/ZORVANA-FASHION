
import { verifyFirebaseUser, verifyAdmin } from "../lib/admin-auth.js";

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" }
  });

async function ensureReviewsTable(db) {
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      customer_uid TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      image_url TEXT DEFAULT '',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `).run();

  await db.prepare(`
    CREATE INDEX IF NOT EXISTS idx_reviews_product
    ON reviews(product_id)
  `).run();
}

// PUBLIC: Get reviews for a product
export async function onRequestGet({ request, env }) {
  try {
    await ensureReviewsTable(env.DB);

    const url = new URL(request.url);
    const productId = Number(url.searchParams.get("product_id"));

    if (!Number.isInteger(productId) || productId <= 0) {
      return json({ success: false, message: "Valid product_id required" }, 400);
    }

    const product = await env.DB.prepare(
      "SELECT id, name FROM products WHERE id = ?"
    ).bind(productId).first();

    if (!product) {
      return json({ success: false, message: "Product not found" }, 404);
    }

    const result = await env.DB.prepare(`
      SELECT id, product_id, customer_name, rating, comment,
             image_url, created_at
      FROM reviews
      WHERE product_id = ?
      ORDER BY created_at DESC, id DESC
    `).bind(productId).all();

   
    const reviews = result.results || [];
    const total = reviews.length;
    const average = total
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / total
      : 0;

    const ratingResult = await env.DB.prepare(`
      SELECT rating, COUNT(*) AS count
      FROM reviews
      WHERE product_id = ?
      GROUP BY rating
    `).bind(productId).all();

    const ratingCounts = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0
    };

    for (const row of (ratingResult.results || [])) {
      ratingCounts[row.rating] = row.count;
    }

    return json({
      success: true,
      reviews,
      total,
      average_rating: Number(average.toFixed(1)),
      rating_counts: ratingCounts
    });
 
  } catch (error) {
    return json({
      success: false,
      message: "Unable to load reviews",
      error: error.message
    }, 500);
  }
}

// CUSTOMER: Submit a review
export async function onRequestPost({ request, env }) {
  try {
    await ensureReviewsTable(env.DB);

    const user = await verifyFirebaseUser(request, env);
    if (!user) {
      return json({ success: false, message: "Please login first" }, 401);
    }

    const body = await request.json();

    const productId = Number(body.product_id);
    const rating = Number(body.rating);
    const comment = String(body.comment || "").trim();
    const imageUrl = String(body.image_url || "").trim();

    if (!Number.isInteger(productId) || productId <= 0) {
      return json({ success: false, message: "Invalid product" }, 400);
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return json({ success: false, message: "Rating must be between 1 and 5" }, 400);
    }

    if (!comment || comment.length > 2000) {
      return json({ success: false, message: "Comment is required (maximum 2000 characters)" }, 400);
    }

    if (imageUrl) {
      try {
        const image = new URL(imageUrl);
        if (
          image.protocol !== "https:" ||
          image.hostname !== "res.cloudinary.com" ||
          !image.pathname.startsWith("/opngws1m/image/upload/")
        ) {
          return json({ success: false, message: "Invalid review photo URL" }, 400);
        }
      } catch {
        return json({ success: false, message: "Invalid review photo URL" }, 400);
      }
    }

    const product = await env.DB.prepare(
      "SELECT id, name FROM products WHERE id = ?"
    ).bind(productId).first();

    if (!product) {
      return json({ success: false, message: "Product not found" }, 404);
    }

    
    // Only customers with a delivered order can review.
    // Use product_id for new orders and product name for legacy orders.
    const deliveredOrder = await env.DB.prepare(`
      SELECT customer_name
      FROM orders
      WHERE customer_uid = ?
        AND LOWER(TRIM(status)) = 'delivered'
        AND (
          product_id = ?
          OR (product_id IS NULL AND product = ?)
        )
      LIMIT 1
    `).bind(user.uid, productId, product.name).first();

    if (!deliveredOrder) {
      return json({
        success: false,
        message: "Only customers who received this product can submit a review"
      }, 403);
    }

    // Allow only one review per customer for each product.
    const existingReview = await env.DB.prepare(`
      SELECT id
      FROM reviews
      WHERE product_id = ? AND customer_uid = ?
      LIMIT 1
    `).bind(productId, user.uid).first();

    if (existingReview) {
      return json({
        success: false,
        message: "You have already reviewed this product"
      }, 409);
    }

    // Publish immediately. No admin approval required.
    const result = await env.DB.prepare(`
      INSERT INTO reviews
        (product_id, customer_uid, customer_name, rating, comment, image_url, status)
      VALUES (?, ?, ?, ?, ?, ?, 'published')
    `).bind(
      productId,
      user.uid,
      deliveredOrder.customer_name || "Verified Customer",
      rating,
      comment,
      imageUrl
    ).run();

    return json({
      success: true,
      message: "Review published successfully",
      review_id: result.meta?.last_row_id
    }, 201);

  } catch (error) {
    return json({
      success: false,
      message: "Unable to submit review",
      error: error.message
    }, 500);
  }
}

// ADMIN: Delete a review
export async function onRequestDelete({ request, env }) {
  try {
    const admin = await verifyAdmin(request, env);
    if (!admin) {
      return json({ success: false, message: "Admin access required" }, 403);
    }

    await ensureReviewsTable(env.DB);

    const url = new URL(request.url);
    const reviewId = Number(url.searchParams.get("id"));

    if (!Number.isInteger(reviewId) || reviewId <= 0) {
      return json({ success: false, message: "Valid review id required" }, 400);
    }

    const result = await env.DB.prepare(
      "DELETE FROM reviews WHERE id = ?"
    ).bind(reviewId).run();

    if (!result.meta?.changes) {
      return json({ success: false, message: "Review not found" }, 404);
    }

    return json({ success: true, message: "Review deleted successfully" });
  } catch (error) {
    return json({
      success: false,
      message: "Unable to delete review",
      error: error.message
    }, 500);
  }
}
