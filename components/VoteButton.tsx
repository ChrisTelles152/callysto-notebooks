"use client";

import { type JSX, useOptimistic, useState, useTransition } from "react";
import { voteNotebook } from "@/lib/actions/vote";
import { formatCount } from "@/lib/format";

type VoteButtonProps = {
  notebookId: string;
  initialVoteCount: number;
  initialHasVoted?: boolean;
  userId: string;
};

type VoteState = {
  count: number;
  hasVoted: boolean;
};

export default function VoteButton({
  notebookId,
  initialVoteCount,
  initialHasVoted = false,
  userId,
}: VoteButtonProps): JSX.Element {
  const [committed, setCommitted] = useState<VoteState>({
    count: initialVoteCount,
    hasVoted: initialHasVoted,
  });
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [optimistic, applyOptimistic] = useOptimistic<VoteState, void>(
    committed,
    (state) => ({ count: state.count + 1, hasVoted: true }),
  );

  const disabled = optimistic.hasVoted || isPending;

  const handleVote = () => {
    if (disabled) return;

    setError(null);
    startTransition(async () => {
      applyOptimistic();
      try {
        const newCount = await voteNotebook(notebookId, userId);
        setCommitted({ count: newCount, hasVoted: true });
      } catch {
        setError("Vote failed. Try again.");
      }
    });
  };

  const ariaLabel = optimistic.hasVoted
    ? `Upvote this notebook. Current count: ${optimistic.count}. Already voted.`
    : `Upvote this notebook. Current count: ${optimistic.count}. Not yet voted.`;

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={handleVote}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-pressed={optimistic.hasVoted}
        className="px-3 py-1.5 rounded-md border border-ink-700 text-moon-100 hover:bg-ink-800 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
      >
        <span
          aria-hidden
          className={optimistic.hasVoted ? "text-accent-500" : ""}
        >
          ▲
        </span>
        <span>Upvote</span>
        <span aria-hidden className="text-ink-700">
          ·
        </span>
        <span aria-live="polite">{formatCount(optimistic.count)}</span>
      </button>

      {error && (
        <p
          role="alert"
          className="text-red-500 text-[10px] font-medium leading-none"
        >
          {error}
        </p>
      )}
    </div>
  );
}
