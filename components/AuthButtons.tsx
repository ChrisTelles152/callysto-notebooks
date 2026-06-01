'use client';

export default function AuthButtons() {
  return (
    <button
      className="rounded-full bg-zinc-900 px-4 py-1.5 text-sm font-medium text-white transition hover:bg-black dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
      onClick={() => {
        // Real auth (NextAuth + GitHub + Google + ORCID) arrives in Phase 1
        window.location.href = '/login';
      }}
    >
      Sign in
    </button>
  );
}
