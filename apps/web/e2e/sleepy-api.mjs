// Stands in for the free server waking up: every answer takes five seconds.
import { createServer } from "node:http";

const product = {
  slug: "halcyon-35",
  category: "cameras",
  name_en: "Sleepy camera",
  name_ar: "كاميرا نعسانة",
  description_en: "Arrived late.",
  description_ar: "وصلت متأخرة.",
  price_cents: 100,
  sold_out: false,
};

createServer((request, response) => {
  if (request.url === "/health") return response.end("ok");
  setTimeout(() => {
    response.setHeader("content-type", "application/json");
    response.end(JSON.stringify(request.url === "/shop/products" ? [product] : product));
  }, 5000);
}).listen(8012, "127.0.0.1");
