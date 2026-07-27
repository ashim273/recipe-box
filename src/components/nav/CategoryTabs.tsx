"use client"; // needs usePathname() to highlight the active tab

import Link from "next/link";
import { usePathname } from "next/navigation";
import { accentForCategory } from "@/lib/categories";

const ACCENT_CLASSES = {
  sage: { active: "bg-sage text-sage-strong", inactive: "hover:bg-sage/30" },
  rose: { active: "bg-rose text-rose-strong", inactive: "hover:bg-rose/30" },
  lavender: { active: "bg-lavender text-lavender-strong", inactive: "hover:bg-lavender/30" },
  beige: { active: "bg-beige text-beige-strong", inactive: "hover:bg-beige/30" },
} as const;

type Category = { slug: string; name: string };

export function CategoryTabs({ categories }: { categories: Category[] }) {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-10 border-b border-border bg-cream/95 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center gap-2 overflow-x-auto px-4 py-3">
        {categories.map((category) => {
          const isActive = pathname.startsWith(`/${category.slug}`);
          const accent = ACCENT_CLASSES[accentForCategory(category.slug)];
          return (
            <Link
              key={category.slug}
              href={`/${category.slug}`}
              className={`shrink-0 rounded-pill px-4 py-2 font-heading text-sm font-medium transition-colors ${
                isActive ? accent.active : `text-ink-muted ${accent.inactive}`
              }`}
            >
              {category.name}
            </Link>
          );
        })}
        <Link
          href="/settings"
          className={`ml-auto shrink-0 rounded-pill px-3 py-2 text-sm text-ink-muted transition-colors hover:bg-border/60 ${
            pathname === "/settings" ? "bg-border/60 text-ink" : ""
          }`}
          aria-label="Settings"
        >
          ⚙ Settings
        </Link>
      </div>
    </nav>
  );
}
