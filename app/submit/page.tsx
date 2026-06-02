import type { Metadata } from "next";
import { SubmitForm } from "@/components/SubmitForm";

export const metadata: Metadata = {
  title: "Submit a notebook",
};

export default function SubmitPage() {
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

      <SubmitForm />
    </div>
  );
}
