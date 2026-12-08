/*
 * Name: Douglas Dickens
 * Date: 2026-12-07
 *
 * Zod rules for the query string sent to GET /api/products.
 * It takes the raw text values from the URL, like ?q=skates&sport=Hockey&page=2.
 *
 * It trims the text, turns numbers such as prices and page numbers from text into real numbers,
 * fills in defaults for sort, page and limit, and checks that the minimum price is not above the maximum price.
 * It gives back either clean, typed values the API route can trust, or a readable error message.
 * It also has the shape of one product row, used to check what Supabase sends back.
 */
import { z } from "zod";

// Allowed sort values

export const SORT_VALUES = [
  "newest",
  "price_asc",
  "price_desc",
  "name_asc",
] as const;

// Query string rules

export const productQuerySchema = z
  .object({
    // free-text search, matched against name, brand and description
    q: z.string().trim().max(100, "Search text is too long.").optional(),

    // exact filters
    sport: z.string().trim().max(50, "Sport name is too long.").optional(),
    category: z.string().trim().max(50, "Category is too long.").optional(),
    brand: z.string().trim().max(50, "Brand name is too long.").optional(),

    // price range; z.coerce turns the text "25" into the number 25
    minPrice: z.coerce
      .number({ error: "Minimum price must be a number." })
      .min(0, "Minimum price can't be negative.")
      .optional(),
    maxPrice: z.coerce
      .number({ error: "Maximum price must be a number." })
      .min(0, "Maximum price can't be negative.")
      .optional(),

    // sorting and pages, with defaults when they are left out
    sort: z.enum(SORT_VALUES, { error: "Please pick a valid sort option." })
      .default("newest"),
    page: z.coerce
      .number({ error: "Page must be a number." })
      .int("Page must be a whole number.")
      .min(1, "Page must be 1 or higher.")
      .default(1),
    limit: z.coerce
      .number({ error: "Limit must be a number." })
      .int("Limit must be a whole number.")
      .min(1, "Limit must be at least 1.")
      .max(48, "Limit can be at most 48.")
      .default(12),
  })
  // cross-field check: min price can't be bigger than max price
  .refine(
    (data) =>
      data.minPrice === undefined ||
      data.maxPrice === undefined ||
      data.minPrice <= data.maxPrice,
    {
      message: "Minimum price must be less than the maximum price.",
      path: ["minPrice"],
    },
  );

export type ProductQuery = z.infer<typeof productQuerySchema>;

// Product rows from Supabase

// one product as the API sends it; coerce makes sure price is always a number
export const productSummarySchema = z.object({
  id: z.number(),
  name: z.string(),
  price: z.coerce.number(),
  brand: z.string().nullable(),
  sport: z.string().nullable(),
  category: z.string().nullable(),
  image_url: z.string().nullable(),
  release_date: z.string().nullable(),
});

export const productListSchema = z.array(productSummarySchema);
