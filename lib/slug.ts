import { eq, and } from "drizzle-orm";
import { notebooks } from "./db/schema";
import type { getDb } from "./db";

/**
 * Generates a kebab-case slug from a title.
 * Max length 60, alphanumeric + hyphens only.
 */
export function generateSlug(title: string): string {
  const slug = title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove diacritics
    .replace(/[^a-z0-9]+/g, "-") // Replace non-alphanumeric with hyphen
    .replace(/^-+|-+$/g, ""); // Trim hyphens

  return slug.substring(0, 60).replace(/-+$/g, "");
}

/**
 * Generates a unique slug for a given user by checking against the database.
 * Appends -2, -3, etc. if collision occurs.
 */
export async function uniqueSlug(
  title: string,
  ownerId: string,
  db: ReturnType<typeof getDb>
): Promise<string> {
  const baseSlug = generateSlug(title) || "notebook";
  let currentSlug = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await db
      .select({ id: notebooks.id })
      .from(notebooks)
      .where(
        and(eq(notebooks.slug, currentSlug), eq(notebooks.ownerId, ownerId))
      )
      .limit(1);

    if (existing.length === 0) {
      return currentSlug;
    }

    counter++;
    const suffix = `-${counter}`;
    // Maintain max length 60 with suffix
    if (baseSlug.length + suffix.length > 60) {
      currentSlug = `${baseSlug.substring(0, 60 - suffix.length)}${suffix}`;
    } else {
      currentSlug = `${baseSlug}${suffix}`;
    }
  }
}
