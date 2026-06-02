import { getDb } from "../lib/db";
import { users } from "../lib/db/schema";
import { eq } from "drizzle-orm";

const USER_ID = "00000000-0000-0000-0000-000000000000";

async function seed() {
  const db = getDb();

  console.log("Checking if user exists...");
  const existing = await db
    .select()
    .from(users)
    .where(eq(users.id, USER_ID))
    .limit(1);

  if (existing.length > 0) {
    console.log("User already exists.");
    process.exit(0);
  }

  console.log("Seeding user...");
  await db.insert(users).values({
    id: USER_ID,
    username: "chris",
    email: "chris@example.com",
    authProvider: "email",
    displayName: "Chris",
  });

  console.log("User seeded successfully.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
