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

/*
 * Name: Daniel Carpintero
 * Date: 2026-12-07
 * Description: This file defines Zod validation schemas for MaxGear product
 * management. It accepts product information, including the name, description,
 * price, brand, sport, category, image URL, release date, and available sizes
 * with their stock quantities. It processes these inputs by checking required
 * fields, data types, valid prices, non-negative stock, and duplicate sizes.
 * It outputs validated product data that can safely be used by the admin
 * product forms and the product management API routes.
 */

// Convert empty optional form fields into null values
const optionalText = (maxLength: number) =>
  z.preprocess(
    (value) => (value === "" || value === undefined ? null : value),
    z.string().trim().max(maxLength).nullable(),
  );

// Convert an empty release date into null and validate supplied dates
const optionalDate = z.preprocess(
  (value) => (value === "" || value === undefined ? null : value),
  z.union([z.iso.date(), z.null()]),
);

// Validate each available size and its stock quantity
const productSizeSchema = z.object({
  size: z.string().trim().min(1, "Please enter a size.").max(30),
  stock: z.preprocess(
    (value) => (value === "" || value === undefined ? undefined : value),
    z.coerce
      .number()
      .int("Stock must be a whole number.")
      .min(0, "Stock cannot be negative."),
  ),
});

// Validate the product information submitted by an administrator
export const productSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Please enter a product name.")
      .max(150, "Product name cannot exceed 150 characters."),

    description: optionalText(2000),

    price: z.preprocess(
      (value) => (value === "" || value === undefined ? undefined : value),
      z.coerce
        .number()
        .finite("Please enter a valid price.")
        .min(0, "Price cannot be negative."),
    ),

    brand: optionalText(100),

    sport: optionalText(100),

    category: optionalText(100),

    image_url: z.preprocess(
      (value) => (value === "" || value === undefined ? null : value),
      z.union([z.url("Please enter a valid image URL."), z.null()]),
    ),

    release_date: optionalDate,

    sizes: z
      .array(productSizeSchema)
      .min(1, "Please add at least one size."),
  })
  .superRefine((product, context) => {
    // Prevent duplicate size entries for the same product
    const sizeNames = product.sizes.map((item) => item.size.toLowerCase());

    if (new Set(sizeNames).size !== sizeNames.length) {
      context.addIssue({
        code: "custom",
        message: "Each size can only be entered once.",
        path: ["sizes"],
      });
    }
  });

// Validate product updates by requiring an existing product ID
export const productUpdateSchema = productSchema.extend({
  id: z.number().int().positive("Invalid product ID."),
});

// Validate product deletion requests
export const productDeleteSchema = z.object({
  id: z.number().int().positive("Invalid product ID."),
});

// Export types for use in admin forms and API routes
export type ProductInput = z.infer<typeof productSchema>;
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>;
export type ProductDeleteInput = z.infer<typeof productDeleteSchema>;
