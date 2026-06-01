"use server";

import { getDb, schema } from "@/lib/db";
import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function voteNotebook(
  notebookId: string,
  userId: string,
): Promise<{ success: boolean; newCount?: number; error?: string }> {
  try {
    const db = getDb();

    const result = await db.transaction(async (tx) => {
      // 1. Insert vote row. targetType is 'notebook'.
      // onConflictDoNothing() will return an empty array if the vote already exists.
      const insertedVote = await tx
        .insert(schema.votes)
        .values({
          userId,
          targetType: "notebook",
          targetId: notebookId,
        })
        .onConflictDoNothing()
        .returning();

      if (insertedVote.length === 0) {
        throw new Error("Already voted");
      }

      // 2. Increment vote count in notebooks table.
      const updatedNotebook = await tx
        .update(schema.notebooks)
        .set({
          voteCount: sql`${schema.notebooks.voteCount} + 1`,
        })
        .where(eq(schema.notebooks.id, notebookId))
        .returning({ voteCount: schema.notebooks.voteCount });

      if (updatedNotebook.length === 0) {
        throw new Error("Notebook not found");
      }

      return updatedNotebook[0].voteCount;
    });

    revalidatePath("/");
    return { success: true, newCount: result };
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to vote";
    return { success: false, error: message };
  }
}
