// Runs on every container start (after migrations) and by `npm run db:seed`.
//
// 1. Makes sure the superadmin from SUPERADMIN_EMAIL / SUPERADMIN_PASSWORD exists.
//    - If the users migration created a placeholder owner for older single-user
//      data, that account becomes the superadmin, keeping all its data.
//    - The password is only set when the account is created, unless
//      SUPERADMIN_RESET_PASSWORD=true (for when you are locked out).
// 2. Gives a brand-new superadmin the starting subjects.
// Nothing else is ever changed, so your data is never overwritten.
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../src/lib/password";
import { createStarterSubjects } from "../src/lib/starter";

const db = new PrismaClient();
const LEGACY_OWNER_ID = "legacy-owner";

async function main() {
  const email = process.env.SUPERADMIN_EMAIL?.trim().toLowerCase();
  // APP_PASSWORD is the old single-user variable; still accepted.
  const password = process.env.SUPERADMIN_PASSWORD || process.env.APP_PASSWORD;
  const resetPassword = process.env.SUPERADMIN_RESET_PASSWORD === "true";

  if (!email || !password) {
    const users = await db.user.count({ where: { passwordHash: { not: "" } } });
    if (users === 0) {
      console.warn("No users can sign in yet. Set SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD and restart.");
    }
    return;
  }
  if (password.length < 8) throw new Error("SUPERADMIN_PASSWORD must be at least 8 characters");

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    const data: { role: "SUPERADMIN"; disabledAt: null; passwordHash?: string } = { role: "SUPERADMIN", disabledAt: null };
    if (resetPassword || !existing.passwordHash) data.passwordHash = await hashPassword(password);
    await db.user.update({ where: { id: existing.id }, data });
    console.log(`Superadmin ${email} is ready${data.passwordHash ? " (password set)" : ""}.`);
    return;
  }

  const legacy = await db.user.findUnique({ where: { id: LEGACY_OWNER_ID } });
  if (legacy && !legacy.passwordHash) {
    await db.user.update({
      where: { id: legacy.id },
      data: { email, name: nameFromEmail(email), passwordHash: await hashPassword(password), role: "SUPERADMIN" },
    });
    console.log(`Existing data now belongs to superadmin ${email}.`);
    return;
  }

  const user = await db.user.create({
    data: { email, name: nameFromEmail(email), passwordHash: await hashPassword(password), role: "SUPERADMIN", onboardedAt: new Date() },
  });
  await createStarterSubjects(db, user.id);
  console.log(`Created superadmin ${email} with the starting subjects.`);
}

function nameFromEmail(email: string): string {
  const local = email.split("@")[0].replace(/[._-]+/g, " ").trim();
  return local ? local.replace(/\b\w/g, (c) => c.toUpperCase()) : "Admin";
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
