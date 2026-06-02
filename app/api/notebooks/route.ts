import { NextRequest, NextResponse } from "next/server";
import { getDb, type Db } from "@/lib/db";
import { notebooks, users } from "@/lib/db/schema";
import { generateSlug, uniqueSlug } from "@/lib/slug";
import { uploadToR2 } from "@/lib/r2";
import { spawn } from "child_process";
import { writeFile, unlink } from "fs/promises";
import { tmpdir } from "os";
import { join } from "path";
import { randomUUID } from "crypto";
import { eq } from "drizzle-orm";

export const runtime = "nodejs";

const PLACEHOLDER_USER_ID = "00000000-0000-0000-0000-000000000000";

type ErrorCode =
  | "VALIDATION_ERROR"
  | "FILE_TOO_LARGE"
  | "INVALID_FORMAT"
  | "FETCH_FAILED"
  | "NBCONVERT_MISSING"
  | "RENDER_FAILED"
  | "STORAGE_FAILED"
  | "DB_ERROR"
  | "INTERNAL_ERROR";

interface ErrorBody {
  error: string;
  code: ErrorCode;
}

interface SuccessBody {
  notebookId: string;
  slug: string;
  previewUrl: string;
}

class NbconvertMissingError extends Error {
  constructor() {
    super("nbconvert missing");
    this.name = "NbconvertMissingError";
  }
}

function isErrno(e: unknown): e is NodeJS.ErrnoException {
  return (
    e !== null &&
    typeof e === "object" &&
    "code" in (e as Record<string, unknown>)
  );
}

function errorResponse(
  code: ErrorCode,
  message: string,
  status: number,
): NextResponse<ErrorBody> {
  return NextResponse.json({ error: message, code }, { status });
}

function getString(fd: FormData, key: string): string | null {
  const v = fd.get(key);
  return typeof v === "string" ? v : null;
}

function getFile(fd: FormData, key: string): File | null {
  const v = fd.get(key);
  if (v instanceof File && v.size > 0) return v;
  return null;
}

function toRawGithubUrl(url: string): string {
  if (url.includes("raw.githubusercontent.com")) {
    return url;
  }
  const match = url.match(
    /^https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/([^/]+)\/(.+)$/,
  );
  if (match) {
    const [, user, repo, ref, path] = match;
    return `https://raw.githubusercontent.com/${user}/${repo}/${ref}/${path}`;
  }
  return url;
}

async function ensurePlaceholderUser(db: Db): Promise<void> {
  const existing = await db.query.users.findFirst({
    where: (u, { eq: eqOp }) => eqOp(u.id, PLACEHOLDER_USER_ID),
    columns: { id: true },
  });
  if (existing) return;

  await db
    .insert(users)
    .values({
      id: PLACEHOLDER_USER_ID,
      username: "chris",
      email: "chris@example.com",
      authProvider: "github",
      authProviderId: "seed-placeholder-chris",
      displayName: "Chris",
    })
    .onConflictDoNothing({ target: users.id });
}

async function renderNotebookToHtml(
  ipynbJsonText: string,
  notebookId: string,
): Promise<string> {
  const tempPath = join(tmpdir(), `${notebookId}.ipynb`);
  await writeFile(tempPath, ipynbJsonText, "utf8");

  try {
    return await new Promise<string>((resolve, reject) => {
      const child = spawn(
        "python3",
        ["-m", "nbconvert", "--to", "html", "--stdout", tempPath],
        {
          stdio: ["ignore", "pipe", "pipe"],
        },
      );

      let stdout = "";
      let stderr = "";

      const timeoutMs = 60_000;
      const timeout = setTimeout(() => {
        child.kill("SIGKILL");
        reject(new Error("nbconvert timeout"));
      }, timeoutMs);

      if (child.stdout) {
        child.stdout.on("data", (chunk: Buffer) => {
          stdout += chunk.toString();
        });
      }
      if (child.stderr) {
        child.stderr.on("data", (chunk: Buffer) => {
          stderr += chunk.toString();
        });
      }

      child.on("error", (err: unknown) => {
        clearTimeout(timeout);
        if (isErrno(err) && err.code === "ENOENT") {
          reject(new NbconvertMissingError());
        } else {
          reject(err);
        }
      });

      child.on("close", (code) => {
        clearTimeout(timeout);
        if (code === 0) {
          resolve(stdout);
        } else {
          reject(
            new Error(
              `nbconvert exited with code ${code}: ${stderr.slice(0, 500)}`,
            ),
          );
        }
      });
    });
  } finally {
    await unlink(tempPath).catch(() => {
      // ignore cleanup errors
    });
  }
}

export async function POST(
  req: NextRequest,
): Promise<NextResponse<SuccessBody | ErrorBody>> {
  try {
    const contentType = req.headers.get("content-type") || "";
    if (!contentType.includes("multipart/form-data")) {
      return errorResponse(
        "VALIDATION_ERROR",
        "Expected multipart/form-data",
        400,
      );
    }

    const form = await req.formData();

    const title = (getString(form, "title") || "").trim();
    if (!title) {
      return errorResponse("VALIDATION_ERROR", "Title is required", 400);
    }

    const descriptionRaw = getString(form, "description");
    const description =
      descriptionRaw && descriptionRaw.trim().length > 0
        ? descriptionRaw.trim()
        : null;

    const tagsRaw = getString(form, "tags") || "";
    const studyUrlRaw = getString(form, "studyUrl");
    const studyUrl =
      studyUrlRaw && studyUrlRaw.trim().length > 0 ? studyUrlRaw.trim() : null;
    const studyTitleRaw = getString(form, "studyTitle");
    const studyTitle =
      studyTitleRaw && studyTitleRaw.trim().length > 0
        ? studyTitleRaw.trim()
        : null;

    const file = getFile(form, "file");
    const githubUrlRaw = getString(form, "githubUrl");

    const hasFile = !!file;
    const hasGithub = !!(githubUrlRaw && githubUrlRaw.trim().length > 0);

    if (hasFile && hasGithub) {
      return errorResponse(
        "VALIDATION_ERROR",
        "Provide either a .ipynb file or a GitHub URL, not both",
        400,
      );
    }
    if (!hasFile && !hasGithub) {
      return errorResponse(
        "VALIDATION_ERROR",
        "Provide either a .ipynb file or a GitHub URL",
        400,
      );
    }

    // Acquire raw notebook content as text
    let ipynbText: string;
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        return errorResponse("FILE_TOO_LARGE", "File too large", 400);
      }
      ipynbText = await file.text();
    } else {
      const githubUrl = githubUrlRaw!.trim();
      if (
        !githubUrl.startsWith("https://github.com/") &&
        !githubUrl.startsWith("https://raw.githubusercontent.com/")
      ) {
        return errorResponse(
          "VALIDATION_ERROR",
          "GitHub URL must be a github.com or raw.githubusercontent.com link",
          400,
        );
      }
      const rawUrl = toRawGithubUrl(githubUrl);

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15_000);
      let ghRes: Response;
      try {
        ghRes = await fetch(rawUrl, {
          signal: controller.signal,
          headers: { "User-Agent": "callysto-notebooks/1.0" },
        });
      } catch {
        clearTimeout(timeout);
        return errorResponse(
          "FETCH_FAILED",
          "Failed to fetch notebook from GitHub",
          400,
        );
      }
      clearTimeout(timeout);

      if (!ghRes.ok) {
        return errorResponse(
          "FETCH_FAILED",
          `GitHub fetch failed with status ${ghRes.status}`,
          400,
        );
      }

      const buf = Buffer.from(await ghRes.arrayBuffer());
      if (buf.length > 10 * 1024 * 1024) {
        return errorResponse("FILE_TOO_LARGE", "File too large", 400);
      }
      ipynbText = buf.toString("utf8");
    }

    // Validate notebook JSON structure
    let parsed: unknown;
    try {
      parsed = JSON.parse(ipynbText);
    } catch {
      return errorResponse("INVALID_FORMAT", "Invalid notebook format", 400);
    }
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("nbformat" in (parsed as object)) ||
      typeof (parsed as { nbformat?: unknown }).nbformat !== "number"
    ) {
      return errorResponse("INVALID_FORMAT", "Invalid notebook format", 400);
    }

    const nb = parsed as {
      nbformat: number;
      cells?: unknown[];
      metadata?: {
        kernelspec?: { language?: string; name?: string };
        language_info?: { name?: string };
      };
    };

    const kernelLanguage =
      nb.metadata?.kernelspec?.language ||
      nb.metadata?.language_info?.name ||
      "python";
    const kernelName = nb.metadata?.kernelspec?.name ?? null;
    const cellCount = Array.isArray(nb.cells) ? nb.cells.length : 0;

    // Parse tags (comma separated, normalized)
    const tags = tagsRaw
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter((t) => t.length > 0);
    const uniqueTags = Array.from(new Set(tags));

    const db = getDb();
    await ensurePlaceholderUser(db);

    const ownerId = PLACEHOLDER_USER_ID;
    const notebookId = randomUUID();
    const slug = await uniqueSlug(title, ownerId, db);

    const ipynbKey = `notebooks/${ownerId}/${notebookId}/raw.ipynb`;
    const htmlKey = `notebooks/${ownerId}/${notebookId}/rendered.html`;

    // Store raw .ipynb
    try {
      await uploadToR2(ipynbKey, ipynbText, "application/x-ipynb+json");
    } catch (err) {
      console.error("[notebooks] R2 raw upload failed", err);
      return errorResponse("STORAGE_FAILED", "Failed to store notebook", 500);
    }

    // Render with nbconvert (temp file + spawn, no shell)
    let renderedHtml: string;
    try {
      renderedHtml = await renderNotebookToHtml(ipynbText, notebookId);
    } catch (err: unknown) {
      if (err instanceof NbconvertMissingError) {
        return errorResponse(
          "NBCONVERT_MISSING",
          "Rendering unavailable",
          500,
        );
      }
      console.error("[notebooks] nbconvert render failed", err);
      return errorResponse("RENDER_FAILED", "Failed to render notebook", 500);
    }

    // Store rendered HTML
    try {
      await uploadToR2(htmlKey, renderedHtml, "text/html; charset=utf-8");
    } catch (err) {
      console.error("[notebooks] R2 html upload failed", err);
      return errorResponse(
        "STORAGE_FAILED",
        "Failed to store rendered notebook",
        500,
      );
    }

    // Persist metadata
    try {
      await db.insert(notebooks).values({
        id: notebookId,
        slug,
        title,
        description,
        tags: uniqueTags,
        ownerId,
        parentNotebookId: null,
        studyUrl,
        studyTitle,
        ipynbPath: ipynbKey,
        htmlPath: htmlKey,
        kernelLanguage,
        kernelName,
        cellCount,
        status: "draft",
      });
    } catch (err) {
      console.error("[notebooks] DB insert failed", err);
      return errorResponse(
        "DB_ERROR",
        "Failed to save notebook metadata",
        500,
      );
    }

    const previewUrl = `/@chris/${slug}`;
    return NextResponse.json(
      { notebookId, slug, previewUrl } satisfies SuccessBody,
      { status: 201 },
    );
  } catch (err) {
    console.error("[notebooks] Unhandled POST error", err);
    return errorResponse("INTERNAL_ERROR", "Internal server error", 500);
  }
}
