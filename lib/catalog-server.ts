
/*
 * Name: Douglas Dickens
 * Date: 2026-12-07
 * Gets the sports and categories from the products table, so new ones show up on their own.
 *
 * getCatalogOptions returns { sports, categories } sorted A to Z with duplicates removed,
 * plus a URL slug for each sport. findSportBySlug turns a slug from the URL back into a sport.
 */
import "server-only";
import { cache } from "react";
import { io } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { CatalogOptions, Sport } from "@/lib/catalog";

// Helper: URL slugs

// "Field Hockey" -> "field-hockey"
const slugSchema = z.string().slugify();

function toSlug(name: string) {
  return slugSchema.parse(name);
}

// Helper: unique values

// one of each value (ignoring case), sorted A to Z
function uniqueSorted(values: (string | null)[]) {
  const byLowerCase = new Map<string, string>();

  for (const value of values) {
    const clean = value?.trim();

    if (clean && !byLowerCase.has(clean.toLowerCase())) {
      byLowerCase.set(clean.toLowerCase(), clean);
    }
  }

  return [...byLowerCase.values()].sort((a, b) => a.localeCompare(b));
}

// Sports and categories from the database

// cache() shares one query per page load
export const getCatalogOptions = cache(
  async (sportName?: string): Promise<CatalogOptions> => {
    // run only on a real request, never while Next.js prerenders the page
    await io();

    const supabase = await createClient();

    // Get sports and categories from products
    const { data: allRows, error } = await supabase
      .from("products")
      .select("sport, category");

    // database down: return empty lists
    if (error || !allRows) {
      return { sports: [], categories: [] };
    }

    // Get the sport images from the sports table
    const { data: sportImages } = await supabase
      .from("sports")
      .select("name, image_url");

    // Match images to sports, ignoring capitalization and extra spaces
    const imageMap = new Map<string, string>();

    for (const row of sportImages ?? []) {
      const key = row.name?.trim().toLowerCase();

      if (key && row.image_url) {
        imageMap.set(key, row.image_url);
      }
    }

    // Sports that have products
    const sports: Sport[] = uniqueSorted(
      allRows.map((row) => row.sport),
    ).map((name) => ({
      name,
      slug: toSlug(name),
      imageUrl: imageMap.get(name.toLowerCase()) ?? null,
    }));

    // Categories, limited to one sport if given
    const rows = sportName
      ? allRows.filter(
          (row) =>
            row.sport?.trim().toLowerCase() === sportName.toLowerCase(),
        )
      : allRows;

    const categories = uniqueSorted(rows.map((row) => row.category));

    return { sports, categories };
  },
);

// Find a sport from its URL slug

export async function findSportBySlug(slug: string) {
  const { sports } = await getCatalogOptions();

  return sports.find((sport) => sport.slug === slug.toLowerCase());
}
