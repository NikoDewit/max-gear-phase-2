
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

import { z } from "zod";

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
