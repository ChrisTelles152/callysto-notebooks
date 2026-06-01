'use client';

import { useParams } from 'next/navigation';
import { useState } from 'react';

// Very small inline mock DB for the scaffold only
const MOCK_NOTEBOOKS: Record<string, any> = {
  'dr-li/reproducible-ml-pipeline': {
    title: 'Reproducible ML Pipeline for Housing Price Prediction',
    owner: { username: 'dr-li', displayName: 'Dr. Mei Li' },
    description: 'Full end-to-end pipeline with feature engineering, model training, and SHAP explainability. Matches the results from the 2024 JMLR paper.',
    tags: ['machine-learning', 'regression', 'interpretability'],
    kernel: 'python',
    cellCount: 47,
    voteCount: 142,
    forkCount: 18,
    commentCount: 23,
    publishedAt: '2026-05-28',
    studyUrl: 'https://doi.org/10.1234/jmlr.2024.123',
  },
  'statmodeler/bayesian-inference-clinical-trials': {
    title: 'Bayesian Hierarchical Models for Multi-Site Clinical Trials',
    owner: { username: 'statmodeler', displayName: 'Alex Rivera' },
    description: 'Re-analysis of the NEJM 2023 statin trial data using Stan and PyMC.',
    tags: ['bayesian', 'clinical-trials', 'pymc'],
    kernel: 'python',
    cellCount: 31,
    voteCount: 87,
    forkCount: 9,
    commentCount: 11,
    publishedAt: '2026-05-24',
  },
};

const DEFAULT_MOCK = {
  title: 'Notebook Detail',
  owner: { username: 'demo', displayName: 'Demo User' },
  description: 'This is a scaffold placeholder. Real notebooks will render the nbconvert HTML output here.',
  tags: ['example'],
  kernel: 'python',
  cellCount: 12,
  voteCount: 4,
  forkCount: 1,
  commentCount: 2,
  publishedAt: '2026-06-01',
};

export default function NotebookDetailPage() {
  const params = useParams<{ username: string; slug: string }>();
  const username = (params?.username || '').replace(/^@/, ''); // tolerate both @user and user
  const slug = params?.slug || '';
  const key = `${username}/${slug}`;

  const nb = MOCK_NOTEBOOKS[key] || DEFAULT_MOCK;
  const ownerUsername = nb.owner?.username || username || 'demo';

  const [votes, setVotes] = useState(nb.voteCount);
  const [hasVoted, setHasVoted] = useState(false);
  const [comments, setComments] = useState([
    { id: 1, author: 'reviewer-jane', body: 'Great work reproducing the exact coefficients from Table 3. Minor note on the random seed — did you try 42 vs 123?', cell: 12 },
    { id: 2, author: 'data-skeptic', body: 'The feature selection step feels under-documented. Which paper section describes the exact criteria?', cell: null },
  ]);
  const [newComment, setNewComment] = useState('');

  const handleUpvote = () => {
    if (!hasVoted) {
      setVotes((v: number) => v + 1);
      setHasVoted(true);
    }
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setComments((c) => [
      ...c,
      { id: Date.now(), author: 'you', body: newComment.trim(), cell: null },
    ]);
    setNewComment('');
  };

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
            <a href={`/@${ownerUsername}`} className="font-mono hover:underline">@{ownerUsername}</a>
            <span>·</span>
            <time>{nb.publishedAt}</time>
            <span className="rounded bg-zinc-100 px-1.5 py-px text-[10px] font-medium dark:bg-zinc-800">{nb.kernel}</span>
            <span className="text-xs text-zinc-500">{nb.cellCount} cells</span>
          </div>
          <h1 className="mt-1 text-3xl font-semibold tracking-tighter">{nb.title}</h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleUpvote}
            disabled={hasVoted}
            className="flex items-center gap-1.5 rounded-full border border-zinc-300 px-4 py-1.5 text-sm font-medium transition enabled:hover:bg-zinc-100 disabled:opacity-70 dark:border-zinc-700 dark:enabled:hover:bg-zinc-900"
            title="Upvote this notebook (mock)"
          >
            ↑ {votes}
          </button>
          <button
            onClick={() => alert('Fork flow (copy notebook + parent link) will be built in Phase 3')}
            className="rounded-full border border-zinc-300 px-4 py-1.5 text-sm font-medium transition hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
          >
            Fork ({nb.forkCount})
          </button>
          <a
            href="/submit"
            className="rounded-full bg-zinc-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-black dark:bg-white dark:text-zinc-900"
          >
            Submit your version
          </a>
        </div>
      </div>

      {nb.studyUrl && (
        <a
          href={nb.studyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block text-sm text-emerald-600 hover:underline dark:text-emerald-400"
        >
          → Original study: {nb.studyUrl}
        </a>
      )}

      {nb.description && (
        <p className="mt-4 max-w-3xl text-lg leading-relaxed text-zinc-700 dark:text-zinc-300">
          {nb.description}
        </p>
      )}

      {nb.tags?.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {nb.tags.map((t: string) => (
            <span key={t} className="rounded-full bg-zinc-100 px-3 py-0.5 text-xs dark:bg-zinc-800">{t}</span>
          ))}
        </div>
      )}

      {/* Rendered notebook placeholder */}
      <div className="mt-10">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-zinc-500">Rendered Notebook</h2>
          <span className="text-xs text-amber-600 dark:text-amber-400">Phase 1: served from R2 (nbconvert HTML)</span>
        </div>
        <div className="min-h-[420px] rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 p-8 text-center dark:border-zinc-700 dark:bg-zinc-900">
          <div className="mx-auto max-w-md">
            <div className="text-4xl">📄</div>
            <p className="mt-4 font-medium">The converted HTML output will be embedded here.</p>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              At upload time we run <code>nbconvert --to html --embed-images</code> and store the result in R2.
              The detail page loads the static HTML directly (no server execution).
            </p>
            <div className="mt-6 text-left text-xs text-zinc-500 dark:text-zinc-500">
              <div className="mb-1 font-medium text-zinc-600 dark:text-zinc-400">Example cells (mock):</div>
              <div className="rounded bg-white p-3 font-mono text-[11px] leading-tight shadow-sm dark:bg-black/40">
                In [3]: df = pd.read_csv(&quot;data/housing.csv&quot;)<br />
                In [4]: model = XGBRegressor().fit(X_train, y_train)<br />
                In [5]: shap.summary_plot(shap_values, X_test)
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Comments (Phase 2 will make these cell-anchored + threaded) */}
      <div className="mt-12">
        <h2 className="mb-4 text-lg font-semibold tracking-tight">
          Comments <span className="font-normal text-zinc-500">({comments.length + nb.commentCount - 2})</span>
        </h2>

        <div className="space-y-4">
          {comments.map((c) => (
            <div key={c.id} className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-mono text-zinc-500">@{c.author}</span>
                {c.cell !== null && (
                  <span className="rounded bg-amber-100 px-1.5 text-[10px] font-medium text-amber-700 dark:bg-amber-950 dark:text-amber-400">
                    cell {c.cell}
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-sm leading-relaxed">{c.body}</p>
              <div className="mt-2 flex gap-3 text-xs">
                <button className="text-zinc-500 hover:text-zinc-700" onClick={() => alert('Upvote comment (Phase 2)')}>↑ 3</button>
                <button className="text-zinc-500 hover:text-zinc-700" onClick={() => alert('Reply UI will thread under this comment (Phase 2)')}>Reply</button>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddComment} className="mt-4">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Leave a comment on the analysis (cell-level comments coming in Phase 2)..."
            className="w-full rounded-xl border border-zinc-300 bg-white p-4 text-sm placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
            rows={3}
          />
          <div className="mt-2 flex justify-end">
            <button
              type="submit"
              className="rounded-full bg-zinc-900 px-5 py-1.5 text-sm font-medium text-white hover:bg-black dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Post comment (mock)
            </button>
          </div>
        </form>
        <p className="mt-2 text-center text-[10px] text-zinc-500">
          Inline cell comments + threading + markdown + real auth will arrive in Phase 2.
        </p>
      </div>
    </div>
  );
}
