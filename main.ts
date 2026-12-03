import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

function resolveBotDir(): string {
  const fromEnv = process.env.MAKEFUN_BOT_DIR;
  return fromEnv && fromEnv.length > 0 ? fromEnv : ".";
}

function resolveOutputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  return fromEnv && fromEnv.length > 0 ? fromEnv : "/output";
}

function loadValidatedPosts(botDir: string): Buffer {
  const sourcePath = join(botDir, "POSTS.json");
  const bytes = readFileSync(sourcePath);
  const text = bytes.toString("utf8");
  const parsed: unknown = JSON.parse(text);
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("POSTS.json must be a JSON object");
  }
  const posts = (parsed as { posts?: unknown }).posts;
  if (!Array.isArray(posts)) {
    throw new Error("POSTS.json posts must be an array");
  }
  if (posts.length < 1 || posts.length > 4) {
    throw new Error("POSTS.json posts must hold 1 to 4 entries");
  }
  for (const entry of posts) {
    if (typeof entry !== "string" || entry.trim().length === 0) {
      throw new Error("POSTS.json posts entries must be non-empty strings");
    }
  }
  return bytes;
}

function main(): void {
  const botDir = resolveBotDir();
  const outputDir = resolveOutputDir();
  const bytes = loadValidatedPosts(botDir);
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, "POSTS.json"), bytes);
}

main();
