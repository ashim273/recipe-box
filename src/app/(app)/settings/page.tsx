import { getCategoriesWithRecipeCounts } from "@/lib/actions/category-actions";
import { CategoryManager } from "@/components/settings/CategoryManager";

// Reads live data, so it can't be statically prerendered at build time —
// see the same note on (app)/page.tsx.
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const categories = await getCategoriesWithRecipeCounts();

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-5 font-heading text-2xl text-ink">Settings</h1>
      <CategoryManager categories={categories} />
    </div>
  );
}
