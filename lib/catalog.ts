
/*
 * Name: Douglas Dickens
 * Date: 2026-12-07
 * Shared values and types for browsing the MaxGear catalogue
 * that are safe to use in both server and browser code. It takes no inputs of its own but other files import from it.
 *
 * It holds the sort choices the API understands, with the label each one shows in the Sort dropdown,
 * and the TypeScript types for products and for the sport and category lists. The lists
 * themselves come from the database in lib/catalog-server.ts
 */

// Sort choices the API understands, with the label shown in the dropdown
export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "name_asc", label: "Name: A to Z" },
] as const;

// Types

// A sport: the name stored in the database, its URL slug, and its image URL
export type Sport = {
  name: string;
  slug: string;
  imageUrl: string | null;
};

// The sport and category lists built from the database
export type CatalogOptions = {
  sports: Sport[];
  categories: string[];
};

// One product as it comes back from GET /api/products
export type ProductSummary = {
  id: number;
  name: string;
  price: number;
  brand: string | null;
  sport: string | null;
  category: string | null;
  image_url: string | null;
  release_date: string | null;
};

// The full JSON body that GET /api/products sends back
export type ProductListResponse = {
  products: ProductSummary[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};
