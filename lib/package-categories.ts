export interface PackageCategory {
  id: string;
  title: string;
  description: string;
  image: any;
  icon?: string;
}

export const packageCategories: PackageCategory[] = [
  {
    id: "open-trip",
    title: "Opentrip",
    description: "Gabung dengan traveler lain dalam perjalanan tak terlupakan. Hemat biaya dengan berbagi pengalaman bersama.",
    image: "/images/categories/open-trip.jpg",
  },
  {
    id: "private-1d",
    title: "Opentrip Private Trip One Day",
    description: "Private trip satu hari untuk pengalaman yang lebih personal dan fleksibel.",
    image: "/images/categories/one-day-trip.jpg",
  },
  {
    id: "private-2d1n",
    title: "Opentrip Private 2 Day 1 Night",
    description: "Private trip 2 hari 1 malam dengan pengalaman lebih lengkap dan menginap.",
    image: "/images/categories/2d1n.jpg",
  },
  {
    id: "private-3d2n",
    title: "Opentrip Private 3 Day 2 Night",
    description: "Private trip 3 hari 2 malam untuk eksplorasi mendalam dan personal.",
    image: "/images/categories/3d2n.jpg",
  },
];

export function getCategoryById(id: string): PackageCategory | undefined {
  return packageCategories.find((cat) => cat.id === id);
}

export function getAllCategoryIds(): string[] {
  return packageCategories.map((cat) => cat.id);
}
