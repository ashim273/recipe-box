import { CategoryTabs } from "@/components/nav/CategoryTabs";
import { getCategories } from "@/lib/actions/category-actions";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const categories = await getCategories();

  return (
    <div className="flex min-h-full flex-col">
      <CategoryTabs categories={categories} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">{children}</main>
    </div>
  );
}
