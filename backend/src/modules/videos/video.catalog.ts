import type { VideoRecord } from "./video.types.js";

/**
 * The video catalog: the single source of truth for which videos this API
 * serves.
 *
 * This file previously had no equivalent — the only video on the site was a
 * 158MB MP4 committed into `frontend/public/videos/`. Everything under
 * `public/` is copied verbatim into the Next.js build output and shipped with
 * every deploy, so a single asset was dominating the bundle while being served
 * without any of the caching or range handling the API already does for
 * images.
 *
 * Dimensions and duration were read from the file's own MP4 headers rather
 * than transcribed from the script, which lists 5:10 against an actual 5:54.
 *
 * `pnpm verify:catalog` checks every `file` below against the storage
 * directory and reports anything missing or unreferenced.
 */
export const videoCatalog: readonly VideoRecord[] = [
  {
    id: "shuddho-batash-bangla",
    file: "shuddho-batash-bangla.mp4",
    title: "শুদ্ধ বাতাস",
    language: "bn-BD",
    description:
      "শুদ্ধ ও দীপ্তি প্লাস্টিক দানব জঞ্জালকে পরাজিত করে নদী ও গ্রাম বাঁচায় — একটি সম্পূর্ণ অ্যানিমেটেড গল্প।",
    width: 1920,
    height: 1080,
    durationSeconds: 354,
    posterImageId: "kids-poster",
    tags: ["kids", "story"],
  },
];
