
function escapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[c]);
}

export async function onRequest({ params, env, request }) {
  const id = Number(params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return new Response("Product not found", { status: 404 });
  }

  const product = await env.DB.prepare(
    "SELECT id, name, description, image, images, selling_price FROM products WHERE id = ?"
  ).bind(id).first();

  if (!product) {
    return new Response("Product not found", { status: 404 });
  }

  let images = [];
  try {
    images = Array.isArray(product.images)
      ? product.images
      : JSON.parse(product.images || "[]");
  } catch {
    images = [];
  }

  const image = images[0] || product.image || "";
  if (!image) {
    return new Response("Product image unavailable", { status: 404 });
  }

  const origin = new URL(request.url).origin;
  const imageUrl = new URL(image, origin).href;
  const productUrl = `${origin}/?product=${product.id}`;

  const title = escapeHtml(product.name);
  const description = escapeHtml(
    product.description || `Shop ${product.name} at ZORVANA FASHION. Price ₹${product.selling_price}.`
  );

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | ZORVANA FASHION</title>
<meta property="og:type" content="product">
<meta property="og:site_name" content="ZORVANA FASHION">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${escapeHtml(imageUrl)}">
<meta property="og:image:secure_url" content="${escapeHtml(imageUrl)}">
<meta property="og:image:alt" content="${title}">
<meta property="og:url" content="${origin}/share/${id}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${escapeHtml(imageUrl)}">
</head>
<body>
<h2>${title}</h2>
<img src="${escapeHtml(imageUrl)}" alt="${title}" style="max-width:100%;height:auto">
<p>₹${Number(product.selling_price || 0)}</p>
<a href="${productUrl}">View Product on ZORVANA FASHION</a>
</body>
</html>`;

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=UTF-8",
      "Cache-Control": "public, max-age=300"
    }
  });
}
