// QA helper: sets the better-auth `role` field on a test user so each
// dashboard role can be exercised end-to-end. Usage:
//   node .qa/set-role.js <email> <User|Operator|Admin>
const fs = require("fs");
const path = require("path");
const { MongoClient } = require("mongodb");

const root = path.resolve(__dirname, "..");
const env = fs.readFileSync(path.join(root, ".env"), "utf8");
const urlMatch = env.match(/^MONGODB_URL=(.*)$/m);
if (!urlMatch) {
  console.error("MONGODB_URL not found in .env");
  process.exit(1);
}

const [email, role] = process.argv.slice(2);
if (!email || !role) {
  console.error("usage: node set-role.js <email> <role>");
  process.exit(1);
}

async function main() {
  const client = new MongoClient(urlMatch[1].trim());
  await client.connect();
  const db = client.db("CareSync");

  const collections = (await db.listCollections().toArray()).map((c) => c.name);
  const userCollection = collections.includes("user") ? "user" : "users";

  const result = await db
    .collection(userCollection)
    .updateOne({ email }, { $set: { role } });

  console.log(
    `matched=${result.matchedCount} modified=${result.modifiedCount} collection=${userCollection}`
  );
  await client.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
