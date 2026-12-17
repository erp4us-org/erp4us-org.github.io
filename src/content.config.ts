import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

export const collections = {
  // StarlightPage renders our versioned routes; don't also publish raw file IDs.
  docs: defineCollection({ loader: async () => [] }),
  guides: defineCollection({
    // Locales share slugs, so the ID is the path (en/install), not the slug.
    loader: glob({
      pattern: "**/*.md",
      base: "./src/content/docs",
      generateId: ({ entry }) => entry.replace(/\.md$/, ""),
    }),
    schema: z.object({
      title: z.string().min(1),
      description: z.string().min(1),
      locale: z.enum(["en", "de"]),
      slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
      translationKey: z.string().min(1),
      order: z.number().int().positive(),
      audience: z.enum(["user", "admin", "developer"]).default("admin"),
      help: z
        .object({
          id: z.string().regex(/^[a-z][a-z0-9.-]+$/),
          anchor: z.string().regex(/^[a-z][a-z0-9-]+$/),
        })
        .optional(),
    }),
  }),
  devlog: defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/devlog" }),
    schema: z.object({
      title: z.string().min(1),
      description: z.string().min(1),
      date: z.coerce.date(),
      author: z.string().min(1),
      locale: z.enum(["en", "de"]),
      slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
      translationKey: z.string().min(1),
      categories: z.array(z.string().min(1)).min(1),
      tags: z.array(z.string().min(1)),
      draft: z.boolean().default(true),
      image: z
        .string()
        .regex(/^\/[a-zA-Z0-9_/-]+\.(png|jpg|webp)$/)
        .optional(),
    }),
  }),
};
