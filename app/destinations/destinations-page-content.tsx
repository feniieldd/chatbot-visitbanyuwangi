"use client";

import { useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useDestinations } from "@/hooks/use-destination";
import { useDestinationCategories } from "@/hooks/use-category";
import DestinationsClient from "./destinations-client";

function DestinationsContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category") || "";

  const { data: categories = [] } = useDestinationCategories();

  // Find category by slug to get the ID for filtering
  const selectedCategory = categories.find((cat) => cat.slug === categoryParam);

  const { data: destinations = [], isLoading } = useDestinations(
    selectedCategory ? { categoryId: selectedCategory.id, published: true } : { published: true }
  );

  const categoryOptions = useMemo(() => [
    { id: "", slug: "", name: "Semua" },
    ...categories,
  ], [categories]);

  return (
    <DestinationsClient
      destinations={destinations}
      categories={categoryOptions}
      categoryParam={categoryParam}
      isLoading={isLoading}
    />
  );
}

export default function DestinationsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <DestinationsContent />
    </Suspense>
  );
}
