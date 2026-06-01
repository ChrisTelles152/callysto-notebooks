import Link from 'next/link';

export default function LoginStub() {
  return (
    <div className="mx-auto max-w-md px-6 py-16 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Sign in to Callysto</h1>
      <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
        Phase 0 scaffold. Real authentication (GitHub, Google, ORCID, email magic links via NextAuth) is Phase 1 work.
      </p>

      <div className="mt-8 space-y-3">
        <button className="w-full rounded-full border border-zinc-300 py-2.5 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900">
          Continue with GitHub (coming soon)
        </button>
        <button className="w-full rounded-full border border-zinc-300 py-2.5 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900">
          Continue with Google
        </button>
        <button className="w-full rounded-full border border-zinc-300 py-2.5 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900">
          Continue with ORCID
        </button>
      </div>

      <p className="mt-8 text-xs text-zinc-500">
        By signing in you agree to our (future) Terms &amp; Code of Conduct for reproducible research.
      </p>

      <Link href="/" className="mt-6 inline-block text-sm text-zinc-600 hover:underline dark:text-zinc-400">
        ← Back to home
      </Link>
    </div>
  );
}
