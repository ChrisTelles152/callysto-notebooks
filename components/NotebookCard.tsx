import Link from 'next/link';

export interface NotebookCardProps {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  ownerUsername: string;
  ownerDisplayName: string | null;
  tags: string[];
  voteCount: number;
  commentCount: number;
  forkCount: number;
  kernelLanguage: string;
  publishedAt: string; // ISO string for display
  htmlPath?: string; // not used in scaffold
}

export default function NotebookCard({
  slug,
  title,
  description,
  ownerUsername,
  ownerDisplayName,
  tags,
  voteCount,
  commentCount,
  forkCount,
  kernelLanguage,
  publishedAt,
}: NotebookCardProps) {
  const displayName = ownerDisplayName || ownerUsername;
  const date = new Date(publishedAt);
  const formattedDate = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
  });

  // Link uses the @username convention in URL (route param will capture "@username")
  const detailHref = `/@${ownerUsername}/${slug}`;

  return (
    <Link
      href={detailHref}
      className="group block rounded-xl border border-zinc-200 bg-white p-5 transition-all hover:border-zinc-300 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-700"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-lg font-semibold leading-snug text-zinc-900 group-hover:text-black dark:text-zinc-100 dark:group-hover:text-white">
            {title}
          </h3>
          <div className="mt-1.5 flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
            <span className="font-mono text-xs text-zinc-500 dark:text-zinc-500">@{ownerUsername}</span>
            <span className="text-zinc-400">·</span>
            <span>{displayName}</span>
          </div>
        </div>
        <div className="shrink-0 rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-medium uppercase tracking-widest text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400">
          {kernelLanguage}
        </div>
      </div>

      {description && (
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {description}
        </p>
      )}

      {tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs text-zinc-700 dark:bg-zinc-900 dark:text-zinc-400"
            >
              {tag}
            </span>
          ))}
          {tags.length > 3 && (
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-500 dark:bg-zinc-900 dark:text-zinc-500">
              +{tags.length - 3}
            </span>
          )}
        </div>
      )}

      <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 text-xs text-zinc-500 dark:border-zinc-900 dark:text-zinc-500">
        <div className="flex items-center gap-3 tabular-nums">
          <span title="Votes">↑ {voteCount}</span>
          <span title="Comments">💬 {commentCount}</span>
          <span title="Forks">⑂ {forkCount}</span>
        </div>
        <time dateTime={publishedAt} className="tabular-nums">
          {formattedDate}
        </time>
      </div>
    </Link>
  );
}
