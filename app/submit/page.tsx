'use client';

import { useState } from 'react';

export default function SubmitPage() {
  const [method, setMethod] = useState<'upload' | 'github'>('upload');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Mock submission — real flow in Phase 1 will:
    // 1. Upload file or fetch GitHub raw
    // 2. Store raw .ipynb in R2
    // 3. Trigger nbconvert render (Python step)
    // 4. Write metadata + R2 paths to Postgres via Drizzle
    // 5. Redirect to the new notebook page

    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
    }, 850);
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16 text-center">
        <div className="mx-auto mb-6 inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
          ✓
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">Notebook received</h1>
        <p className="mt-3 text-zinc-600 dark:text-zinc-400">
          Thank you. In the full Phase 1 flow this would now be converted with nbconvert, stored in R2,
          and published to your profile at <span className="font-mono text-sm">@you/your-notebook</span>.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <a href="/" className="rounded-full border px-5 py-2 text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-900">
            Back to home
          </a>
          <a href="/submit" className="rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white hover:bg-black dark:bg-white dark:text-zinc-900">
            Submit another
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Publish a notebook</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Upload a <code className="font-mono text-sm">.ipynb</code> or link a public GitHub file.
          It will be rendered to static HTML at upload time (no execution yet — Phase 3).
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Metadata */}
        <div className="space-y-4">
          <div>
            <label htmlFor="title" className="mb-1.5 block text-sm font-medium">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              id="title"
              name="title"
              type="text"
              required
              placeholder="Reproducible analysis of ..."
              className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:placeholder:text-zinc-600"
            />
          </div>

          <div>
            <label htmlFor="description" className="mb-1.5 block text-sm font-medium">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={3}
              placeholder="What does this notebook show? Which paper or study does it reproduce?"
              className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:placeholder:text-zinc-600"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="tags" className="mb-1.5 block text-sm font-medium">
                Tags (comma separated)
              </label>
              <input
                id="tags"
                name="tags"
                type="text"
                placeholder="machine-learning, bayesian, reproduction"
                className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:placeholder:text-zinc-600"
              />
            </div>
            <div>
              <label htmlFor="studyUrl" className="mb-1.5 block text-sm font-medium">
                Original study / paper URL
              </label>
              <input
                id="studyUrl"
                name="studyUrl"
                type="url"
                placeholder="https://doi.org/10.1234/..."
                className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:placeholder:text-zinc-600"
              />
            </div>
          </div>
        </div>

        {/* Submission method */}
        <div>
          <label className="mb-2 block text-sm font-medium">Source</label>
          <div className="flex rounded-lg border border-zinc-200 p-1 dark:border-zinc-800">
            <button
              type="button"
              onClick={() => setMethod('upload')}
              className={`flex-1 rounded-md px-4 py-2 text-sm font-medium transition ${
                method === 'upload'
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                  : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900'
              }`}
            >
              Upload .ipynb file
            </button>
            <button
              type="button"
              onClick={() => setMethod('github')}
              className={`flex-1 rounded-md px-4 py-2 text-sm font-medium transition ${
                method === 'github'
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                  : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900'
              }`}
            >
              GitHub file URL
            </button>
          </div>

          {method === 'upload' && (
            <div className="mt-3">
              <label
                htmlFor="ipynb"
                className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-zinc-50 py-10 text-center transition hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900"
              >
                <div className="text-2xl">📓</div>
                <div className="mt-2 text-sm font-medium">Drop your .ipynb here or click to browse</div>
                <div className="mt-1 text-xs text-zinc-500">Max 10 MB • .ipynb only</div>
                <input id="ipynb" name="ipynb" type="file" accept=".ipynb" className="hidden" required={method === 'upload'} />
              </label>
            </div>
          )}

          {method === 'github' && (
            <div className="mt-3">
              <input
                type="url"
                name="githubUrl"
                placeholder="https://github.com/owner/repo/blob/main/analysis.ipynb"
                required={method === 'github'}
                className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-mono placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
              />
              <p className="mt-1.5 text-xs text-zinc-500">
                We will fetch the raw file via GitHub’s CDN. Private repos require GitHub OAuth (Phase 1).
              </p>
            </div>
          )}
        </div>

        <div>
          <label htmlFor="kernel" className="mb-1.5 block text-sm font-medium">
            Kernel / Language
          </label>
          <select
            id="kernel"
            name="kernel"
            defaultValue="python"
            className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950"
          >
            <option value="python">Python 3</option>
            <option value="r">R</option>
            <option value="julia">Julia</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div className="flex items-center gap-4 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-11 items-center justify-center rounded-full bg-zinc-900 px-8 text-sm font-semibold text-white transition hover:bg-black disabled:opacity-60 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {isSubmitting ? 'Processing…' : 'Publish notebook'}
          </button>
          <button
            type="button"
            onClick={() => alert('Draft save will store metadata only (no R2 upload)')}
            className="h-11 rounded-full border border-zinc-300 px-6 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-900"
          >
            Save draft
          </button>
        </div>

        <p className="text-xs text-zinc-500 dark:text-zinc-500">
          Note: Full submission pipeline (R2 storage + nbconvert rendering + Postgres metadata) is Phase 1 work.
          This form demonstrates the intended UX.
        </p>
      </form>
    </div>
  );
}
