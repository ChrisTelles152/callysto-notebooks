import NotebookCard, { type NotebookCardProps } from '@/components/NotebookCard';

// Mock data for Phase 0 scaffold (real data will come from DB + R2 in Phase 1)
const mockNotebooks: NotebookCardProps[] = [
  {
    id: 'nb-001',
    slug: 'reproducible-ml-pipeline',
    title: 'Reproducible ML Pipeline for Housing Price Prediction',
    description: 'Full end-to-end pipeline with feature engineering, model training, and SHAP explainability. Matches the results from the 2024 JMLR paper.',
    ownerUsername: 'dr-li',
    ownerDisplayName: 'Dr. Mei Li',
    tags: ['machine-learning', 'regression', 'interpretability'],
    voteCount: 142,
    commentCount: 23,
    forkCount: 18,
    kernelLanguage: 'python',
    publishedAt: '2026-05-28T14:22:00Z',
  },
  {
    id: 'nb-002',
    slug: 'bayesian-inference-clinical-trials',
    title: 'Bayesian Hierarchical Models for Multi-Site Clinical Trials',
    description: 'Re-analysis of the NEJM 2023 statin trial data using Stan and PyMC. Includes prior sensitivity checks and posterior predictive validation.',
    ownerUsername: 'statmodeler',
    ownerDisplayName: 'Alex Rivera',
    tags: ['bayesian', 'clinical-trials', 'pymc'],
    voteCount: 87,
    commentCount: 11,
    forkCount: 9,
    kernelLanguage: 'python',
    publishedAt: '2026-05-24T09:15:00Z',
  },
  {
    id: 'nb-003',
    slug: 'single-cell-rna-atlas',
    title: 'Building a Cross-Species Single-Cell Atlas (replication)',
    description: 'Replication of the 2025 Nature Methods atlas paper. All preprocessing, integration (scVI), and marker gene identification steps.',
    ownerUsername: 'genomics-anna',
    ownerDisplayName: 'Anna Kowalski',
    tags: ['single-cell', 'bioinformatics', 'scvi-tools'],
    voteCount: 64,
    commentCount: 7,
    forkCount: 12,
    kernelLanguage: 'python',
    publishedAt: '2026-05-19T18:40:00Z',
  },
  {
    id: 'nb-004',
    slug: 'causal-inference-econometrics',
    title: 'Difference-in-Differences and Synthetic Control in R',
    description: 'Clean, documented replication of Card & Krueger minimum wage study plus modern extensions using the did and synth packages.',
    ownerUsername: 'econ-repro',
    ownerDisplayName: 'Prof. David Chen',
    tags: ['causal-inference', 'econometrics', 'r'],
    voteCount: 51,
    commentCount: 4,
    forkCount: 6,
    kernelLanguage: 'r',
    publishedAt: '2026-05-15T11:05:00Z',
  },
  {
    id: 'nb-005',
    slug: 'climate-extremes-attribution',
    title: 'Event Attribution for 2023 European Heatwaves',
    description: 'Python notebook reproducing the key figures from the 2024 WWA rapid attribution study. Uses xarray, scipy, and cartopy.',
    ownerUsername: 'climate-data',
    ownerDisplayName: 'Climate Data Lab',
    tags: ['climate', 'attribution', 'xarray'],
    voteCount: 39,
    commentCount: 2,
    forkCount: 5,
    kernelLanguage: 'python',
    publishedAt: '2026-05-10T22:30:00Z',
  },
  {
    id: 'nb-006',
    slug: 'polars-vs-pandas-benchmarks',
    title: 'Polars vs Pandas: 2026 Performance Benchmarks',
    description: 'Rigorous, reproducible benchmarks across 12 real-world data tasks (filter, join, groupby, window). Includes memory profiling and query plans.',
    ownerUsername: 'data-mike',
    ownerDisplayName: 'Mike Patel',
    tags: ['polars', 'pandas', 'performance'],
    voteCount: 29,
    commentCount: 15,
    forkCount: 3,
    kernelLanguage: 'python',
    publishedAt: '2026-05-08T16:55:00Z',
  },
];

export default function HomePage() {
  return (
    <div className="bg-white dark:bg-zinc-950">
      {/* Hero */}
      <section className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto max-w-5xl px-6 py-20 text-center md:py-28">
          <div className="mx-auto max-w-3xl">
            <h1 className="text-balance text-5xl font-semibold tracking-tighter text-zinc-900 dark:text-white md:text-6xl">
              Science publishes results.<br />Nobody checks the math.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-balance text-xl text-zinc-600 dark:text-zinc-400">
              Callysto is the open platform for publishing, reviewing, and running Jupyter notebooks.
              Reproduce analyses. Comment at the cell level. Fork and improve.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <a
                href="#recent"
                className="inline-flex h-12 items-center justify-center rounded-full bg-zinc-900 px-8 text-sm font-semibold text-white transition hover:bg-black dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                Browse recent notebooks
              </a>
              <a
                href="/submit"
                className="inline-flex h-12 items-center justify-center rounded-full border border-zinc-300 px-8 text-sm font-semibold transition hover:bg-white dark:border-zinc-700 dark:hover:bg-zinc-900"
              >
                Publish your notebook
              </a>
            </div>
            <p className="mt-4 text-xs text-zinc-500 dark:text-zinc-500">
              Phase 0 scaffold · Real publishing &amp; execution in Phase 1–3
            </p>
          </div>
        </div>
      </section>

      {/* Recent Notebooks */}
      <section id="recent" className="mx-auto max-w-6xl px-6 py-16">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Recent Notebooks</h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              The latest published analyses from the community
            </p>
          </div>
          <a
            href="/explore"
            className="hidden text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 md:block"
          >
            View all →
          </a>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {mockNotebooks.map((nb) => (
            <NotebookCard key={nb.id} {...nb} />
          ))}
        </div>

        <div className="mt-10 text-center md:hidden">
          <a href="/explore" className="text-sm font-medium text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200">
            View all notebooks →
          </a>
        </div>
      </section>

      {/* Principles teaser (from INTENT) */}
      <section className="border-t border-zinc-200 bg-zinc-50 py-12 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto max-w-4xl px-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
          <p className="font-medium text-zinc-700 dark:text-zinc-300">Built on four principles:</p>
          <div className="mt-3 flex flex-wrap justify-center gap-x-8 gap-y-1 text-xs tracking-wide">
            <span>Executable first</span>
            <span>Open by default</span>
            <span>Reproducibility as a value</span>
            <span>Community signal over gatekeeping</span>
          </div>
        </div>
      </section>
    </div>
  );
}
