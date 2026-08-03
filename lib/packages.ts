import fs from "fs";
import path from "path";

const packagesDirectory = path.join(process.cwd(), "content/packages");

// Image imports
import ijenImage from "@/assets/hero-ijen.jpg";
import baluranImage from "@/assets/baluran.jpg";
import pulauMerahImage from "@/assets/pulau-merah.jpg";

const packageImages: Record<string, any> = {
  "open-trip-djawatan-baluran": baluranImage,
  "baluran-only": baluranImage,
  "open-trip-kawahijen-only": ijenImage,
};

export interface Package {
  slug: string;
  title: string;
  description: string;
  duration: string;
  price: string;
  includes: string[];
  excludes: string[];
  image: any;
  content?: string;
}

export function getPackageBySlug(slug: string): Package | null {
  try {
    const fullPath = path.join(packagesDirectory, `${slug}.md`);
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

    // Parse JSON arrays
    if (frontmatter.includes && typeof frontmatter.includes === "string") {
      try {
        frontmatter.includes = JSON.parse(frontmatter.includes);
      } catch {
        frontmatter.includes = [];
      }
    }
    if (frontmatter.excludes && typeof frontmatter.excludes === "string") {
      try {
        frontmatter.excludes = JSON.parse(frontmatter.excludes);
      } catch {
        frontmatter.excludes = [];
      }
    }

    // Remove image from frontmatter since we use imported images
    delete frontmatter.image;

    return {
      slug,
      image: packageImages[slug] || packageImages["ijen-blue-fire-tour"],
      ...frontmatter,
      content,
    } as Package;
  } catch {
    return null;
  }
}

export function getAllPackages(): Package[] {
  try {
    const slugs = fs.readdirSync(packagesDirectory).map((file) => file.replace(/\.md$/, ""));

    return slugs
      .map((slug) => getPackageBySlug(slug))
      .filter((pkg): pkg is Package => pkg !== null);
  } catch {
    return [];
  }
}

export function getPackageSlugs(): string[] {
  try {
    return fs.readdirSync(packagesDirectory).map((file) => file.replace(/\.md$/, ""));
  } catch {
    return [];
  }
}
