"use client";

import { useEffect, useRef } from "react";
import Slide from "@/components/slides/Slide";
import { imageUrl, videoUrl } from "@/lib/api";

/**
 * The "শুদ্ধ বাতাস" story film.
 *
 * The 159MB MP4 used to live in `frontend/public/videos/`, which meant it was
 * copied into the Next.js build output and shipped with every deploy. It is
 * served by the API now, on the same path as every other asset, so the bytes
 * are cached for a month and delivered with range support — the browser
 * fetches only the segment it is about to play instead of the whole file.
 *
 * Dimensions are stated so the player reserves its space before any bytes
 * arrive, and `preload="metadata"` keeps the initial request to a few KB.
 */

const VIDEO_ID = "shuddho-batash-bangla";
const POSTER_IMAGE_ID = "kids-poster";

const ShuddhoBatashVideo = () => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const slideSlot = video.closest(".slide-slot");
    if (!slideSlot) return;

    const observer = new MutationObserver(() => {
      if (!slideSlot.classList.contains("is-active") && !video.paused) {
        video.pause();
      }
    });

    observer.observe(slideSlot, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  return (
    <Slide
      title="শুদ্ধ বাতাস — গল্প ও অ্যানিমেশন"
      lead={
        <p className="kalpurush">
          প্লাস্টিক দানব জঞ্জালকে পরাজিত করে শুদ্ধ ও দীপ্তির নদী ও গ্রাম বাঁচানোর গল্প দেখো!
        </p>
      }
      figure={
        <div className="kids-video-frame">
          <video
            ref={videoRef}
            className="kids-video"
            controls
            playsInline
            preload="metadata"
            width={1920}
            height={1080}
            poster={imageUrl(POSTER_IMAGE_ID)}
            src={videoUrl(VIDEO_ID)}
          >
            আপনার ব্রাউজারে HTML5 ভিডিও চলে না।
          </video>
        </div>
      }
    />
  );
};

export default ShuddhoBatashVideo;
