import Link from 'next/link';

export default function TopicsStub() {
  const topics = ['machine-learning', 'bayesian', 'single-cell', 'causal-inference', 'climate', 'reproducibility', 'r', 'polars'];
  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="text-2xl font-semibold tracking-tight">Topics</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">Tag-based discovery (Phase 1+)</p>

      <div className="mt-8 flex flex-wrap gap-2">
        {topics.map((t) => (
          <span key={t} className="rounded-full border border-zinc-200 px-4 py-1 text-sm dark:border-zinc-700">{t}</span>
        ))}
      </div>

      <Link href="/" className="mt-10 inline-block text-sm text-zinc-600 hover:underline">← Home</Link>
    </div>
  );
}
