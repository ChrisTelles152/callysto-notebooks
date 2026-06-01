import Link from 'next/link';

export default function ExploreStub() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">Explore notebooks</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">
        Full search, filters (tag, language, date, vote count), and infinite scroll will be built in Phase 1.
      </p>

      <div className="mt-8 rounded-xl border border-dashed border-zinc-300 p-8 text-center dark:border-zinc-700">
        <p className="text-sm">For now, check out the <Link href="/#recent" className="underline">recent notebooks on the homepage</Link>.</p>
      </div>

      <Link href="/" className="mt-8 inline-block text-sm text-zinc-600 hover:underline">← Home</Link>
    </div>
  );
}
