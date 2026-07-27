import { redirect } from "next/navigation";
import { getCategories } from "@/lib/actions/category-actions";

// This reads live data (and redirects based on it), so it can't be
// statically prerendered at build time — Next.js would otherwise try to
// run this query during the build itself, before any database is reachable.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const categories = await getCategories();
  redirect(categories.length > 0 ? `/${categories[0].slug}` : "/settings");
}
