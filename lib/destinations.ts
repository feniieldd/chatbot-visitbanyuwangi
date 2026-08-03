import fs from "fs";
import path from "path";

const destinationsDirectory = path.join(process.cwd(), "content/destinations");

// Image imports
import baluranImage from "@/assets/baluran.jpg";
import boomBeachImage from "@/assets/boom-beach.jpg";
import pulauMerahImage from "@/assets/pulau-merah.jpg";
import heroIjenImage from "@/assets/hero-ijen.jpg";

const destinationImages: Record<string, any> = {
  "kawah-ijen": heroIjenImage,
  "pulau-merah": pulauMerahImage,
  "baluran-national-park": baluranImage,
  "pantai-boom": boomBeachImage,
};

export interface Destination {
  slug: string;
  title: string;
  description: string;
  category: string;
  location: string;
  image: any;
  content?: string;
}

export function getDestinationBySlug(slug: string): Destination | null {
  try {
    const fullPath = path.join(destinationsDirectory, `${slug}.md`);
    const fileContents = fs.readFileSync(fullPath, "utf8");

    // Parse frontmatter
    const match = fileContents.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!match) return null;

    const frontmatter: any = {};
    const lines = match[1].split("\n");
    for (const line of lines) {
      const colonIndex = line.indexOf(":");
      if (colonIndex > 0) {
        const key = line.slice(0, colonIndex).trim();
        let value = line.slice(colonIndex + 1).trim();
        if (value.startsWith('"') && value.endsWith('"')) {
          value = value.slice(1, -1);
        }
        frontmatter[key] = value;
      }
    }

    const content = match[2] || "";

    // Remove image from frontmatter since we use imported images
    delete frontmatter.image;

    return {
      slug,
      image: destinationImages[slug] || destinationImages["pulau-merah"],
      ...frontmatter,
      content,
    } as Destination;
  } catch {
    return null;
  }
}

export function getAllDestinations(): Destination[] {
  try {
    const slugs = fs.readdirSync(destinationsDirectory).map((file) => file.replace(/\.md$/, ""));

    return slugs
      .map((slug) => getDestinationBySlug(slug))
      .filter((destination): destination is Destination => destination !== null);
  } catch {
    return [];
  }
}

export function getDestinationsByCategory(category: string): Destination[] {
  const allDestinations = getAllDestinations();
  return allDestinations.filter((d) => d.category.toLowerCase() === category.toLowerCase());
}

export function getDestinationSlugs(): string[] {
  try {
    return fs.readdirSync(destinationsDirectory).map((file) => file.replace(/\.md$/, ""));
  } catch {
    return [];
  }
}
