"use client";

import { useOptimistic, useState, useTransition } from "react";
import { voteNotebook, type VoteResult } from "@/lib/actions/vote";
import { formatCount } from "@/lib/format";

export type VoteButtonProps = {
  notebookId: string;
  userId: string;
  initialVoteCount: number;
  initialHasVoted: boolean;
};

function errorLabel(error: Extract<VoteResult, { ok: false }>["error"]): string {
  switch (error) {
    case "invalid_input":
      return "Could not vote";
    case "not_found":
      return "Notebook missing";
    case "db_error":
      return "Try again";
  }
}

export function VoteButton(props: VoteButtonProps) {
  const [voteCount, setVoteCount] = useState<number>(props.initialVoteCount);
  const [hasVoted, setHasVoted] = useState<boolean>(props.initialHasVoted);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [optimisticCount, addOptimistic] = useOptimistic<number, number>(
    voteCount,
    (current, delta) => current + delta,
  );

  function handleClick(): void {
    if (hasVoted || isPending) return;
    setErrorMsg(null);
    startTransition(async () => {
      addOptimistic(1);
      const result = await voteNotebook(props.notebookId, props.userId);
      if (result.ok) {
        setVoteCount(result.voteCount);
        setHasVoted(true);
      } else {
        setErrorMsg(errorLabel(result.error));
      }
    });
  }

  const ariaLabel = hasVoted
    ? "You have upvoted this notebook"
    : `Upvote notebook, current count ${optimisticCount}`;

  return (
    <span className="inline-flex items-center">
      <button
        type="button"
        onClick={handleClick}
        disabled={hasVoted || isPending}
        aria-pressed={hasVoted}
        aria-label={ariaLabel}
        aria-busy={isPending}
        className="px-3 py-1.5 rounded-md border border-ink-700 text-moon-100 hover:bg-ink-800 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
      >
        ▲ Upvote · {formatCount(optimisticCount)}
      </button>
      {errorMsg !== null && (
        <span className="ml-2 text-xs text-rose-400" aria-hidden>
          {errorMsg}
        </span>
      )}
      <span role="status" aria-live="polite" className="sr-only">
        {errorMsg ?? ""}
      </span>
    </span>
  );
}
