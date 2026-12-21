import Link from "next/link";

export default function NotFound() {
  return (
    <div className="w-full min-h-[60vh] flex flex-col justify-center items-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-bold text-[#23336A]">Page not found</h1>
      <p className="max-w-prose text-[#23336A]">
        The page you are looking for does not exist or has moved.
      </p>
      <Link
        href="/main"
        className="rounded-lg bg-[#23336A] px-5 py-2 font-semibold text-white hover:opacity-90"
      >
        Back to the portal
      </Link>
    </div>
  );
}
