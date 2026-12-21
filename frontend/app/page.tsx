import { redirect } from "next/navigation";

/**
 * `/` is redirected to `/Main` by `next.config.mjs`. This keeps the root route
 * working even if that config redirect is ever removed, instead of rendering
 * the empty `<div>` wrapped in a `<Suspense>` that used to live here.
 */
export default function RootPage() {
  redirect("/main");
}
