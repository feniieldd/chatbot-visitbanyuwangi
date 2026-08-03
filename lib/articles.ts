import fs from "fs";
import path from "path";

const articlesDirectory = path.join(process.cwd(), "content/articles");

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  author: string;
  date: string;
  content?: string;
}

export function getArticleBySlug(slug: string): Article | null {
  try {
    const fullPath = path.join(articlesDirectory, `${slug}.md`);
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

    // Get excerpt from content (first paragraph or first 150 chars)
    const content = match[2] || "";
    const firstParagraph = content.split("\n\n")[0].replace(/[#*`]/g, "").trim();
    const excerpt = firstParagraph.length > 150
      ? firstParagraph.slice(0, 150) + "..."
      : firstParagraph;

    return {
      slug,
      excerpt,
      ...frontmatter,
      content,
    } as Article;
  } catch {
    return null;
  }
}

export function getAllArticles(): Article[] {
  const slugs = fs.readdirSync(articlesDirectory).map((file) => file.replace(/\.md$/, ""));

  return slugs
    .map((slug) => getArticleBySlug(slug))
    .filter((article): article is Article => article !== null);
}

export function getArticleSlugs(): string[] {
  return fs.readdirSync(articlesDirectory).map((file) => file.replace(/\.md$/, ""));
}
