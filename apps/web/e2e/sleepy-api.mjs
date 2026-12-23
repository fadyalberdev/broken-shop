// Stands in for the free server waking up: every answer takes five seconds.
import { createServer } from "node:http";

const product = {
  slug: "halcyon-35",
  name: "Sleepy camera",
  description: "Arrived late.",
  price_cents: 100,
};

createServer((request, response) => {
  if (request.url === "/health") return response.end("ok");
  setTimeout(() => {
    response.setHeader("content-type", "application/json");
    response.end(JSON.stringify(product));
  }, 5000);
}).listen(8012, "127.0.0.1");
