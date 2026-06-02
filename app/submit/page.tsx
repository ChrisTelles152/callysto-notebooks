"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SubmitPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const res = await fetch("/api/notebooks", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong during submission.");
        return;
      }

      // Success! Redirect to the newly created notebook.
      // Hardcoded username 'chris' for now as per phase 1 requirement.
      router.push(`/@chris/${data.slug}`);
    } catch (err) {
      console.error("Submission failed:", err);
      setError("Failed to submit notebook. Please check your connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight text-moon-50">
          Submit a notebook
        </h1>
        <p className="mt-2 text-ink-500">
          Upload a <code className="font-mono">.ipynb</code> file or point us at
          one on GitHub. We&apos;ll render it, store it, and give it a
          permanent home on your profile.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        {error && (
          <div className="rounded-md bg-red-900/20 border border-red-900/50 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* Source */}
        <fieldset
          className="rounded-lg border border-ink-800 bg-ink-900 p-5"
          disabled={loading}
        >
          <legend className="px-2 text-sm text-moon-200">Source</legend>

          <div className="space-y-4">
            <label className="block">
              <span className="text-sm text-moon-200">
                Upload <code className="font-mono">.ipynb</code> file
              </span>
              <input
                type="file"
                name="file"
                accept=".ipynb,application/json"
                className="mt-2 block w-full text-sm text-ink-500 file:mr-3 file:rounded-md file:border-0 file:bg-ink-800 file:px-3 file:py-1.5 file:text-moon-100 hover:file:bg-ink-700 disabled:opacity-50"
              />
            </label>

            <div className="flex items-center gap-3 text-xs uppercase tracking-wider text-ink-500">
              <span className="h-px flex-1 bg-ink-800" aria-hidden />
              <span>or</span>
              <span className="h-px flex-1 bg-ink-800" aria-hidden />
            </div>

            <label className="block">
              <span className="text-sm text-moon-200">GitHub URL</span>
              <input
                type="url"
                name="githubUrl"
                placeholder="https://github.com/user/repo/blob/main/analysis.ipynb"
                className="mt-2 block w-full rounded-md border border-ink-700 bg-ink-950 px-3 py-2 text-moon-100 placeholder:text-ink-600 focus:border-accent-500 focus:outline-none disabled:opacity-50"
              />
              <span className="mt-1 block text-xs text-ink-500">
                We&apos;ll fetch and store the raw notebook.
              </span>
            </label>
          </div>
        </fieldset>

        {/* Metadata */}
        <fieldset
          className="rounded-lg border border-ink-800 bg-ink-900 p-5 space-y-4"
          disabled={loading}
        >
          <legend className="px-2 text-sm text-moon-200">
            About this notebook
          </legend>

          <label className="block">
            <span className="text-sm text-moon-200">Title</span>
            <input
              type="text"
              name="title"
              required
              maxLength={200}
              placeholder="Replicating Card & Krueger (1994)"
              className="mt-2 block w-full rounded-md border border-ink-700 bg-ink-950 px-3 py-2 text-moon-100 placeholder:text-ink-600 focus:border-accent-500 focus:outline-none disabled:opacity-50"
            />
          </label>

          <label className="block">
            <span className="text-sm text-moon-200">Description</span>
            <textarea
              name="description"
              rows={4}
              placeholder="What does this notebook show? What study or question does it address?"
              className="mt-2 block w-full rounded-md border border-ink-700 bg-ink-950 px-3 py-2 text-moon-100 placeholder:text-ink-600 focus:border-accent-500 focus:outline-none disabled:opacity-50"
            />
          </label>

          <label className="block">
            <span className="text-sm text-moon-200">Tags</span>
            <input
              type="text"
              name="tags"
              placeholder="economics, replication, diff-in-diff"
              className="mt-2 block w-full rounded-md border border-ink-700 bg-ink-950 px-3 py-2 text-moon-100 placeholder:text-ink-600 focus:border-accent-500 focus:outline-none disabled:opacity-50"
            />
            <span className="mt-1 block text-xs text-ink-500">
              Comma-separated. Used for topic pages.
            </span>
          </label>

          <label className="block">
            <span className="text-sm text-moon-200">
              Link to original study <span className="text-ink-500">(optional)</span>
            </span>
            <input
              type="url"
              name="studyUrl"
              placeholder="https://www.aeaweb.org/articles?id=..."
              className="mt-2 block w-full rounded-md border border-ink-700 bg-ink-950 px-3 py-2 text-moon-100 placeholder:text-ink-600 focus:border-accent-500 focus:outline-none disabled:opacity-50"
            />
          </label>

          <label className="block">
            <span className="text-sm text-moon-200">
              Study title <span className="text-ink-500">(optional)</span>
            </span>
            <input
              type="text"
              name="studyTitle"
              placeholder="The Effect of the Minimum Wage on Employment"
              className="mt-2 block w-full rounded-md border border-ink-700 bg-ink-950 px-3 py-2 text-moon-100 placeholder:text-ink-600 focus:border-accent-500 focus:outline-none disabled:opacity-50"
            />
          </label>
        </fieldset>

        <div className="flex items-center justify-between">
          <span className="text-xs text-ink-500">
            You must be signed in to publish. Drafts are private until you hit
            publish.
          </span>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-md bg-accent-500 text-ink-950 font-medium hover:bg-accent-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Submitting..." : "Continue"}
          </button>
        </div>
      </form>
    </div>
  );
}
