import { NextRequest, NextResponse } from "next/server";
import { spawn } from "child_process";
import fs from "fs/promises";
import os from "os";
import path from "path";
import crypto from "crypto";
import { getDb } from "@/lib/db";
import { notebooks, users } from "@/lib/db/schema";
import { uploadToR2 } from "@/lib/r2";
import { uniqueSlug } from "@/lib/slug";

const USER_ID = "00000000-0000-0000-0000-000000000000";
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

/**
 * Transforms a standard GitHub URL to a raw GitHub content URL.
 */
function getRawGithubUrl(url: string): string {
  try {
    const urlObj = new URL(url);
    if (urlObj.hostname === "github.com") {
      // https://github.com/user/repo/blob/main/path/to/file.ipynb
      // -> https://raw.githubusercontent.com/user/repo/main/path/to/file.ipynb
      const parts = urlObj.pathname.split("/");
      if (parts[3] === "blob") {
        parts.splice(3, 1);
        urlObj.hostname = "raw.githubusercontent.com";
        urlObj.pathname = parts.join("/");
        return urlObj.toString();
      }
    }
    return url;
  } catch {
    return url;
  }
}

/**
 * Renders a notebook JSON string to HTML using nbconvert.
 */
async function renderNotebook(content: string): Promise<string> {
  const tmpDir = os.tmpdir();
  const tmpFile = path.join(tmpDir, `notebook-${crypto.randomUUID()}.ipynb`);
  await fs.writeFile(tmpFile, content);

  return new Promise((resolve, reject) => {
    const proc = spawn("python3", [
      "-m",
      "nbconvert",
      "--to",
      "html",
      "--stdout",
      tmpFile,
    ]);
    let stdout = "";
    let stderr = "";

    proc.stdout.on("data", (data) => (stdout += data.toString()));
    proc.stderr.on("data", (data) => (stderr += data.toString()));

    proc.on("error", (err: any) => {
      if (err.code === "ENOENT") {
        reject(new Error("NBCONVERT_MISSING"));
      } else {
        reject(err);
      }
    });

    proc.on("close", async (code) => {
      // Cleanup temp file
      try {
        await fs.unlink(tmpFile);
      } catch (e) {
        // Ignore cleanup errors
      }

      if (code !== 0) {
        if (stderr.includes("No module named nbconvert")) {
          reject(new Error("NBCONVERT_MISSING"));
        } else {
          reject(new Error(`nbconvert failed: ${stderr}`));
        }
      } else {
        resolve(stdout);
      }
    });
  });
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const tagsRaw = formData.get("tags") as string;
    const studyUrl = formData.get("studyUrl") as string;
    const studyTitle = formData.get("studyTitle") as string;
    const file = formData.get("file") as File | null;
    const githubUrl = formData.get("githubUrl") as string;

    // 1. Validation
    if (!title) {
      return NextResponse.json(
        { error: "Title is required", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    const hasFile = file && file.size > 0;
    const hasGithub = !!githubUrl;

    if ((!hasFile && !hasGithub) || (hasFile && hasGithub)) {
      return NextResponse.json(
        {
          error: "Exactly one of file or githubUrl is required",
          code: "VALIDATION_ERROR",
        },
        { status: 400 }
      );
    }

    let content = "";

    // 2. Resolve Content
    if (hasFile) {
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: "File too large", code: "FILE_TOO_LARGE" },
          { status: 400 }
        );
      }
      content = await file.text();
    } else {
      const rawUrl = getRawGithubUrl(githubUrl);
      const res = await fetch(rawUrl);
      if (!res.ok) {
        return NextResponse.json(
          { error: "Failed to fetch GitHub URL", code: "FETCH_FAILED" },
          { status: 400 }
        );
      }
      const buffer = await res.arrayBuffer();
      if (buffer.byteLength > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: "File too large", code: "FILE_TOO_LARGE" },
          { status: 400 }
        );
      }
      content = Buffer.from(buffer).toString("utf-8");
    }

    // 3. Parse and Validate Notebook Format
    let nb: any;
    try {
      nb = JSON.parse(content);
    } catch (e) {
      return NextResponse.json(
        { error: "Invalid notebook format (not JSON)", code: "INVALID_FORMAT" },
        { status: 400 }
      );
    }

    if (!nb || typeof nb !== "object" || !nb.nbformat) {
      return NextResponse.json(
        { error: "Invalid notebook format", code: "INVALID_FORMAT" },
        { status: 400 }
      );
    }

    // 4. Render HTML
    let renderedHtml = "";
    try {
      renderedHtml = await renderNotebook(content);
    } catch (err: any) {
      if (err.message === "NBCONVERT_MISSING") {
        return NextResponse.json(
          { error: "Rendering unavailable", code: "NBCONVERT_MISSING" },
          { status: 500 }
        );
      }
      return NextResponse.json(
        { error: "Failed to render notebook", code: "RENDER_ERROR" },
        { status: 500 }
      );
    }

    // 5. Extract Metadata
    const kernelLanguage =
      nb.metadata?.kernelspec?.language ||
      nb.metadata?.language_info?.name ||
      "python";
    const kernelName =
      nb.metadata?.kernelspec?.name ||
      nb.metadata?.language_info?.name ||
      "python3";
    const cellCount = Array.isArray(nb.cells) ? nb.cells.length : 0;
    const tags = tagsRaw
      ? tagsRaw
          .split(",")
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean)
      : [];

    // 6. Database and Storage
    const db = getDb();

    // Ensure user exists (Seed if necessary)
    await db.insert(users).values({
      id: USER_ID,
      username: "chris",
      email: "chris@example.com",
      authProvider: "email",
      displayName: "Chris",
    }).onConflictDoNothing();

    const notebookId = crypto.randomUUID();
    const slug = await uniqueSlug(title, USER_ID, db);

    const ipynbPath = `notebooks/${USER_ID}/${notebookId}/raw.ipynb`;
    const htmlPath = `notebooks/${USER_ID}/${notebookId}/rendered.html`;

    // Parallel uploads
    await Promise.all([
      uploadToR2(ipynbPath, content, "application/json"),
      uploadToR2(htmlPath, renderedHtml, "text/html"),
    ]);

    await db.insert(notebooks).values({
      id: notebookId,
      slug,
      title,
      description: description || null,
      tags,
      ownerId: USER_ID,
      studyUrl: studyUrl || null,
      studyTitle: studyTitle || null,
      ipynbPath,
      htmlPath,
      kernelLanguage,
      kernelName,
      cellCount,
      status: "draft",
    });

    return NextResponse.json(
      {
        notebookId,
        slug,
        previewUrl: `/@chris/${slug}`,
      },
      { status: 201 }
    );
  } catch (err: any) {
    console.error("Submission error:", err);
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
