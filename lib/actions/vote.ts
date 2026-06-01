"use server";

import { eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";

/**
 * Idempotent upvote for a notebook. Inserts a vote row keyed on
 * (userId, "notebook", notebookId); increments notebooks.vote_count only when
 * the insert wins (i.e. the unique index did not absorb it). Returns the
 * resulting vote count.
 */
export async function voteNotebook(
  notebookId: string,
  userId: string,
): Promise<number> {
  if (typeof notebookId !== "string" || notebookId.trim().length === 0) {
    throw new Error("notebookId is required");
  }
  if (typeof userId !== "string" || userId.trim().length === 0) {
    throw new Error("userId is required");
  }

  const db = getDb();

  return await db.transaction(async (tx) => {
    // votes.target_id is generic (no FK to notebooks.id), so confirm the
    // notebook exists before inserting to avoid orphaned vote rows.
    const existing = await tx
      .select({
        id: schema.notebooks.id,
        voteCount: schema.notebooks.voteCount,
      })
      .from(schema.notebooks)
      .where(eq(schema.notebooks.id, notebookId))
      .limit(1);

    if (existing.length === 0) {
      throw new Error("Notebook not found");
    }

    const inserted = await tx
      .insert(schema.votes)
      .values({
        userId,
        targetType: "notebook",
        targetId: notebookId,
      })
      .onConflictDoNothing()
      .returning({ id: schema.votes.id });

    if (inserted.length === 0) {
      return existing[0].voteCount;
    }

    const [updated] = await tx
      .update(schema.notebooks)
      .set({
        voteCount: sql<number>`${schema.notebooks.voteCount} + 1`,
      })
      .where(eq(schema.notebooks.id, notebookId))
      .returning({ voteCount: schema.notebooks.voteCount });

    if (!updated) {
      throw new Error("Notebook vote count update failed");
    }

    return updated.voteCount;
  });
}
