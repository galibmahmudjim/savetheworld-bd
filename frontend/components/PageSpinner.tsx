/**
 * Shared full-page loading indicator for the route-level `loading.tsx` files.
 *
 * Deliberately a server component built from Tailwind's own animation
 * utilities: a Suspense fallback should not need to ship a JS bundle before it
 * can show the user that something is happening.
 */
export default function PageSpinner() {
  return (
    <div
      className="w-full min-h-[60vh] flex flex-col justify-center items-center gap-4"
      role="status"
      aria-live="polite"
    >
      <div
        className="h-16 w-16 rounded-full border-4 border-[#23336A]/20 border-t-[#23336A] motion-safe:animate-spin"
        aria-hidden="true"
      />
      <span className="sr-only">Loading</span>
    </div>
  );
}
