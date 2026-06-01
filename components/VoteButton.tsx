"use client";

import { useOptimistic, useState, useTransition } from "react";
import { voteNotebook } from "@/lib/actions/vote";
import { formatCount } from "@/lib/format";

type VoteButtonProps = {
  notebookId: string;
  initialCount: number;
};

export function VoteButton({ notebookId, initialCount }: VoteButtonProps) {
  // Base count state, updated only after successful server action.
  const [count, setCount] = useState(initialCount);
  const [voted, setVoted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Optimistic count used for immediate UI feedback.
  // It reverts automatically if the transition fails or completes without a state update.
  const [optimisticCount, addOptimisticVote] = useOptimistic(
    count,
    (state: number, amount: number) => state + amount,
  );

  const handleVote = () => {
    if (voted || isPending) return;

    startTransition(async () => {
      setError(null);
      addOptimisticVote(1);

      // Hardcoded userId placeholder as per requirements
      const userId = "00000000-0000-0000-0000-000000000000";
      const result = await voteNotebook(notebookId, userId);

      if (result.success && result.newCount !== undefined) {
        setCount(result.newCount);
        setVoted(true);
      } else {
        setError(result.error || "Failed to vote");
      }
    });
  };

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleVote}
        disabled={isPending || voted}
        aria-label="Upvote notebook"
        className="px-3 py-1.5 rounded-md border border-ink-700 text-moon-100 hover:bg-ink-800 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
      >
        ▲ Upvote · {formatCount(optimisticCount)}
      </button>
      {error && (
        <p className="text-red-500 text-xs mt-1" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
