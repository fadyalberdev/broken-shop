// The game's database files are 6 MB as they come and 2 MB packed. Runs after every npm install.
import { createReadStream, createWriteStream } from "node:fs";
import { mkdir } from "node:fs/promises";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";
import { createGzip } from "node:zlib";

const from = new URL("pglite.data", import.meta.resolve("@electric-sql/pglite"));
const to = new URL("../public/on-call/pglite.data.gz", import.meta.url);
await mkdir(new URL(".", to), { recursive: true });
await pipeline(
  createReadStream(fileURLToPath(from)),
  createGzip({ level: 9 }),
  createWriteStream(fileURLToPath(to)),
);
