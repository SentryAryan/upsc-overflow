// One-off index creation for ARY-183 item 8 (index creation only; no data
// is read for writing or modified). Reads MONGO_DB_URI from .env.local.
// Safe to re-run: createIndex is a no-op when an equivalent index exists.
// The same indexes are declared in the Mongoose schemas, so future
// deployments create them via model init as well.
import { readFileSync } from "node:fs";
import mongoose from "mongoose";

const envText = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
const uriMatch = envText.match(/^MONGO_DB_URI=(.*)$/m);
if (!uriMatch) {
  throw new Error("MONGO_DB_URI not found in .env.local");
}
const uri = uriMatch[1].trim();

await mongoose.connect(uri);

try {
const INDEXES = [
  // Home/list default sort.
  ["questions", { createdAt: -1 }],
  // Already declared via schema index:true — ensured here for completeness.
  ["answers", { question: 1 }],
  ["comments", { question: 1 }],
  ["comments", { answer: 1 }],
  // Compound vote-count indexes (ARY-183 item 8).
  ["likes", { question: 1, isLiked: 1 }],
  ["likes", { answer: 1, isLiked: 1 }],
  ["likes", { comment: 1, isLiked: 1 }],
];

for (const [collection, keys] of INDEXES) {
  const name = await mongoose.connection.db
    .collection(collection)
    .createIndex(keys, { background: true });
  console.log(`ensured ${collection} ${JSON.stringify(keys)} -> ${name}`);
}

for (const collection of ["questions", "answers", "comments", "likes"]) {
  const names = (await mongoose.connection.db.collection(collection).indexes())
    .map((i) => i.name)
    .join(", ");
  console.log(`${collection} indexes: ${names}`);
}
} finally {
  await mongoose.disconnect();
}
