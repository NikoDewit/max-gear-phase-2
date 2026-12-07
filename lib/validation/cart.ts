// Name: Caelan Abugan
// Date: 2026-12-04
// Description: Zod rules for the MaxGear cart and wishlist. It takes the raw
// values sent to the API or typed into a form, like a product id, a size, a
// quantity, or a cart item id. It checks that ids are positive whole numbers,
// that a size was picked, and that the quantity is at least 1. It gives back
// either the cleaned data or an easy to read error message. The same rules can
// be used in the browser and in API routes so they always match.
import { z } from "zod";

// rules for adding a product to the cart
export const cartAddSchema = z.object({
  productId: z.number().int().positive("Please choose a valid product."),
  size: z.string().trim().min(1, "Please choose a size."),
  quantity: z.number().int().min(1, "Quantity must be at least 1."),
});

// rules for changing how many of an item are in the cart
export const cartUpdateSchema = z.object({
  itemId: z.number().int().positive("Please choose a valid cart item."),
  quantity: z.number().int().min(1, "Quantity must be at least 1."),
});

// rules for taking an item out of the cart
export const cartRemoveSchema = z.object({
  itemId: z.number().int().positive("Please choose a valid cart item."),
});

// rules for saving or removing a product on the wishlist
export const wishlistSchema = z.object({
  productId: z.number().int().positive("Please choose a valid product."),
});