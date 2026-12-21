"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { IoMdArrowRoundBack } from "react-icons/io";
import { FiHome } from "react-icons/fi";

/**
 * Returns to the previous in-app page, or falls back to `/Main`.
 * Also offers a direct Home pill so visitors can jump to the main presentation
 * from any content page.
 */
const BackButton = () => {
  const router = useRouter();

  const handleBack = () => {
    const hasInAppHistory =
      typeof window !== "undefined" &&
      window.sessionStorage.getItem("stw:has-history") === "1" &&
      window.history.length > 1;

    if (hasInAppHistory) {
      router.back();
    } else {
      router.push("/Main");
    }
  };

  return (
    <div className="back-nav">
      <button
        type="button"
        onClick={handleBack}
        aria-label="Go back to the previous page"
        className="back-pill"
      >
        <IoMdArrowRoundBack className="back-pill__icon" aria-hidden="true" />
        <span>Back</span>
      </button>

      <Link
        href="/Main"
        className="back-pill back-pill--home"
        aria-label="Go to main presentation"
      >
        <FiHome className="back-pill__homeIcon" aria-hidden="true" />
        <span>Presentation</span>
      </Link>
    </div>
  );
};

export default BackButton;
