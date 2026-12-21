import { readdir } from "node:fs/promises";
import path from "node:path";
import { env } from "../config/index.js";
import { imageCatalog } from "../modules/images/image.catalog.js";
import { resolveFile } from "../modules/images/image.repository.js";
import { SUPPORTED_EXTENSIONS as IMAGE_EXTENSIONS } from "../modules/images/image.mime.js";
import { videoCatalog } from "../modules/videos/video.catalog.js";
import { SUPPORTED_EXTENSIONS as VIDEO_EXTENSIONS } from "../modules/videos/video.mime.js";
import { resolveFile as resolveVideoFile } from "../modules/videos/video.repository.js";

/**
 * Storage directories also hold documentation (`README.md` explaining how to
 * supply the files that are too large to commit). Only media is checked for
 * orphans, or that prose would be reported as an asset nothing serves.
 */
function isMedia(name: string, extensions: readonly string[]): boolean {
  const dot = name.lastIndexOf(".");
  return dot > 0 && extensions.includes(name.slice(dot).toLowerCase());
}

/**
 * Checks each catalog against its storage directory in both directions and
 * reports any drift. Run it after adding, renaming or deleting an asset.
 *
 * Exits non-zero on a mismatch so it can gate a build.
 */

type Problem = { kind: string; detail: string };

async function main(): Promise<void> {
  const problems: Problem[] = [];

  const onDisk = new Set(
    (await readdir(env.imageStorageDir, { withFileTypes: true }))
      .filter((entry) => entry.isFile() && isMedia(entry.name, IMAGE_EXTENSIONS))
      .map((entry) => entry.name),
  );

  const referenced = new Set<string>();
  let dimensionIssues = 0;

  for (const record of imageCatalog) {
    referenced.add(record.file);

    if (!onDisk.has(record.file)) {
      problems.push({
        kind: "missing-file",
        detail: `"${record.id}" points at "${record.file}", which is not in storage`,
      });
      continue;
    }

    try {
      await resolveFile(record);
    } catch (error) {
      problems.push({
        kind: "unreadable",
        detail: `"${record.id}": ${error instanceof Error ? error.message : String(error)}`,
      });
    }

    if (record.width <= 0 || record.height <= 0) {
      dimensionIssues += 1;
      problems.push({
        kind: "bad-dimensions",
        detail: `"${record.id}" has width ${record.width} and height ${record.height}`,
      });
    }
  }

  for (const file of onDisk) {
    if (!referenced.has(file)) {
      problems.push({
        kind: "orphan-file",
        detail: `"${file}" is in storage but no catalog entry serves it`,
      });
    }
  }

  console.log(`images storage:  ${path.resolve(env.imageStorageDir)}`);
  console.log(`images catalog:  ${imageCatalog.length} entries`);
  console.log(`images on disk:  ${onDisk.size} files`);

  // --- videos --------------------------------------------------------------

  const videosOnDisk = new Set(
    (await readdir(env.videoStorageDir, { withFileTypes: true }))
      .filter((entry) => entry.isFile() && isMedia(entry.name, VIDEO_EXTENSIONS))
      .map((entry) => entry.name),
  );

  const videosReferenced = new Set<string>();

  for (const record of videoCatalog) {
    // A record served from object storage has no local file to check, and on a
    // serverless deployment there is no storage directory at all.
    if (record.publicUrl || env.VIDEO_PUBLIC_BASE_URL) {
      continue;
    }

    videosReferenced.add(record.file);

    if (!videosOnDisk.has(record.file)) {
      problems.push({
        kind: "missing-file",
        detail: `video "${record.id}" points at "${record.file}", which is not in storage`,
      });
      continue;
    }

    try {
      await resolveVideoFile(record);
    } catch (error) {
      problems.push({
        kind: "unreadable",
        detail: `video "${record.id}": ${error instanceof Error ? error.message : String(error)}`,
      });
    }

    if (record.width <= 0 || record.height <= 0) {
      dimensionIssues += 1;
      problems.push({
        kind: "bad-dimensions",
        detail: `video "${record.id}" has width ${record.width} and height ${record.height}`,
      });
    }

    if (record.durationSeconds <= 0) {
      problems.push({
        kind: "bad-duration",
        detail: `video "${record.id}" has duration ${record.durationSeconds}`,
      });
    }
  }

  for (const file of videosOnDisk) {
    if (!videosReferenced.has(file)) {
      problems.push({
        kind: "orphan-file",
        detail: `video "${file}" is in storage but no catalog entry serves it`,
      });
    }
  }

  console.log(`videos storage:  ${path.resolve(env.videoStorageDir)}`);
  console.log(`videos catalog:  ${videoCatalog.length} entries`);
  console.log(`videos on disk:  ${videosOnDisk.size} files`);

  if (problems.length === 0) {
    console.log("\nOK - every catalog entry resolves and every file is served.");
    return;
  }

  console.error(`\n${problems.length} problem(s):`);
  for (const problem of problems) {
    console.error(`  [${problem.kind}] ${problem.detail}`);
  }
  if (dimensionIssues > 0) {
    console.error(
      "\nDimensions are required by next/image to reserve layout space.",
    );
  }
  process.exitCode = 1;
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
