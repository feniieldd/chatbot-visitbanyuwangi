import fs from "fs";
import path from "path";

const eventsDirectory = path.join(process.cwd(), "content/events");

// Image imports
import gandrungSewuImage from "@/assets/gandrung-sewu.jpg";
import banyuwangiFestivalImage from "@/assets/banyuwangi-festival.jpg";

const eventImages: Record<string, any> = {
  "gandrung-sewu": gandrungSewuImage,
  "banyuwangi-festival": banyuwangiFestivalImage,
};

export interface Event {
  slug: string;
  title: string;
  description: string;
  date: string;
  location: string;
  image: any;
  imageSrc: string;
  content?: string;
}

export function getEventBySlug(slug: string): Event | null {
  try {
    const fullPath = path.join(eventsDirectory, `${slug}.md`);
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
      image: eventImages[slug] || eventImages["gandrung-sewu"],
      imageSrc: eventImages[slug]?.src || "/assets/gandrung-sewu.jpg",
      ...frontmatter,
      content,
    } as Event;
  } catch {
    return null;
  }
}

export function getAllEvents(): Event[] {
  try {
    const slugs = fs.readdirSync(eventsDirectory).map((file) => file.replace(/\.md$/, ""));

    return slugs
      .map((slug) => getEventBySlug(slug))
      .filter((event): event is Event => event !== null);
  } catch {
    return [];
  }
}

export function getEventSlugs(): string[] {
  try {
    return fs.readdirSync(eventsDirectory).map((file) => file.replace(/\.md$/, ""));
  } catch {
    return [];
  }
}
