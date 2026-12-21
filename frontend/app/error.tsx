"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Replace with your error reporting service when one is wired up.
    console.error(error);
  }, [error]);

  return (
    <div className="w-full min-h-[60vh] flex flex-col justify-center items-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-bold text-[#23336A]">
        Something went wrong
      </h1>
      <p className="max-w-prose text-[#23336A]">
        This page ran into an unexpected problem. You can try loading it again.
      </p>
      <button
        type="button"
        onClick={reset}
        className="rounded-lg bg-[#23336A] px-5 py-2 font-semibold text-white hover:opacity-90"
      >
        Try again
      </button>
    </div>
  );
}
