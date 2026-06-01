import { notFound } from 'next/navigation';

interface Props {
  params: Promise<{ username: string }>;
}

export default async function UserProfile({ params }: Props) {
  const { username: raw } = await params;
  const username = raw.replace(/^@/, '');

  // In real app this would fetch from DB + list their published notebooks
  if (!username) return notFound();

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <div className="flex items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-zinc-200 dark:bg-zinc-800" />
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">@{username}</h1>
          <p className="text-sm text-zinc-500">Profile page (Phase 1)</p>
        </div>
      </div>

      <div className="mt-10">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-widest text-zinc-500">Published notebooks</h2>
        <div className="rounded-xl border border-dashed p-8 text-sm text-zinc-600 dark:text-zinc-400">
          This user’s public notebooks will appear here (with NotebookCard grid).
        </div>
      </div>

      <p className="mt-8 text-xs text-zinc-500">
        Full profiles (bio, contribution stats, fork history) are Phase 2.
      </p>
    </div>
  );
}
