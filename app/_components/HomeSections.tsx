"use client";

import { useMemo } from "react";
import { useDestinationCategories } from "@/hooks/use-category";
import { useDestinations } from "@/hooks/use-destination";
import CategorySection, { CategoryWithCount } from "./CategorySection";
import FeaturedDestinations, { DestinationData } from "./FeaturedDestinations";
import { PackageCategoriesSection } from "./PackageCategoriesSection";

export function HomeSections() {
  // Fetch categories and destinations from API
  const { data: categories = [] } = useDestinationCategories();
  const { data: destinations = [] } = useDestinations({ published: true });

  // Calculate destination counts per category
  const categoriesWithCount = useMemo<CategoryWithCount[] | undefined>(() => {
    if (categories.length === 0) {
      // Return undefined to use component defaults if no data
      return undefined;
    }

    return categories.map((category) => {
      const count = destinations.filter(
        (dest) => dest.categoryId === category.id
      ).length;

      return {
        id: category.id,
        slug: category.slug,
        name: category.name,
        description: category.description,
        imageUrl: category.imageUrl,
        count,
      };
    });
  }, [categories, destinations]);

  // Transform destinations for FeaturedDestinations component
  const featuredDestinations = useMemo<DestinationData[] | undefined>(() => {
    if (destinations.length === 0) {
      // Return undefined to use component defaults if no data
      return undefined;
    }

    return destinations.slice(0, 4).map((dest) => ({
      id: dest.id,
      slug: dest.slug,
      title: dest.title,
      description: dest.description,
      location: dest.location,
      imageUrl: dest.imageUrl,
      category: dest.category
        ? { id: dest.category.id, name: dest.category.name }
        : null,
    }));
  }, [destinations]);

  return (
    <>
      <PackageCategoriesSection />
      <CategorySection categories={categoriesWithCount} />
      <FeaturedDestinations destinations={featuredDestinations} />
    </>
  );
}
