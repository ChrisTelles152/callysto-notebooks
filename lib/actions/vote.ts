"use server";

import { eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/lib/db";

export type VoteResult =
  | { ok: true; voteCount: number; alreadyVoted: boolean }
  | { ok: false; error: "invalid_input" | "not_found" | "db_error" };

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

class NotFoundError extends Error {
  constructor() {
    super("notebook_not_found");
    this.name = "NotFoundError";
  }
}

export async function voteNotebook(
  notebookId: string,
  userId: string,
): Promise<VoteResult> {
  if (
    typeof notebookId !== "string" ||
    typeof userId !== "string" ||
    !UUID_RE.test(notebookId) ||
    !UUID_RE.test(userId)
  ) {
    return { ok: false, error: "invalid_input" };
  }

  try {
    const db = getDb();

    const { voteCount, alreadyVoted } = await db.transaction(async (tx) => {
      const inserted = await tx
        .insert(schema.votes)
        .values({
          userId,
          targetType: "notebook",
          targetId: notebookId,
        })
        .onConflictDoNothing({
          target: [
            schema.votes.userId,
            schema.votes.targetType,
            schema.votes.targetId,
          ],
        })
        .returning({ id: schema.votes.id });

      if (inserted.length === 0) {
        const existing = await tx
          .select({ voteCount: schema.notebooks.voteCount })
          .from(schema.notebooks)
          .where(eq(schema.notebooks.id, notebookId));

        if (existing.length === 0) {
          throw new NotFoundError();
        }

        return {
          voteCount: existing[0].voteCount,
          alreadyVoted: true,
        };
      }

      const updated = await tx
        .update(schema.notebooks)
        .set({
          voteCount: sql`${schema.notebooks.voteCount} + 1`,
        })
        .where(eq(schema.notebooks.id, notebookId))
        .returning({ voteCount: schema.notebooks.voteCount });

      if (updated.length === 0) {
        throw new NotFoundError();
      }

      return {
        voteCount: updated[0].voteCount,
        alreadyVoted: false,
      };
    });

    return { ok: true, voteCount, alreadyVoted };
  } catch (err) {
    if (err instanceof NotFoundError) {
      return { ok: false, error: "not_found" };
    }
    return { ok: false, error: "db_error" };
  }
}
