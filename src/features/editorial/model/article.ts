import { z } from "zod";

export const articleDraftSchema = z.object({
  title: z.string().trim().min(1).max(200),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(200),
  excerpt: z.string().trim().min(1).max(600),
  body: z.string().trim().min(1).max(30000),
});

export const articleIdSchema = z.string().uuid();

export const articleStatusSchema = z.enum([
  "draft",
  "in_review",
  "approved",
  "published",
  "archived",
]);

export type ArticleStatus = z.infer<typeof articleStatusSchema>;

export interface EditorialArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string[];
  status: ArticleStatus;
  version: number;
  updated_at: string;
  published_at: string | null;
}

export function asArticleParagraphs(input: string): string[] {
  return input
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}
