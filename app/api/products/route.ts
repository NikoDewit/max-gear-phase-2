/*
 * Name: Douglas Dickens
 * Date: 2026-12-07
 *
 * REST API route that lists MaxGear products for the browsing pages.
 * Anyone can use it, even when logged out, since the catalogue is public.
 *
 * GET takes optional query string values: q (search text), sport, category, brand, minPrice, maxPrice,
 * sort, page and limit, for example /api/products?sport=Hockey&sort=price_asc&page=2.
 * It checks those values with Zod, then builds one Supabase query that searches, filters, sorts
 * and returns only the requested page of results, and checks the rows that come back with Zod too.
 * It sends back JSON with the products plus page, limit,
 * total and totalPages, or an error with 400 for bad input and 500 if the database has a problem.
 */
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { productListSchema, productQuerySchema } from "@/lib/validation/products";

// columns the product cards need (no description, to keep responses small)
const LIST_COLUMNS =
  "id, name, price, brand, sport, category, image_url, release_date";

// Escapes the LIKE wildcards % and _ so they are searched as normal characters
function escapeLike(text: string) {
  return text.replace(/[\\%_]/g, (match) => `\\${match}`);
}

// Removes characters that would break Supabase's .or() filter syntax
function cleanSearch(text: string) {
  return text.replace(/[,()"*\\%_]/g, " ").trim();
}

// GET /api/products: search, filter, sort and page through products
export async function GET(request: NextRequest) {
  // Read and check the query string

  // turn ?a=1&b=2 into an object like { a: "1", b: "2" }, skipping empty values like ?q=
  const raw = Object.fromEntries(
    [...request.nextUrl.searchParams.entries()].filter(
      ([, value]) => value.trim() !== "",
    ),
  );

  const result = productQuerySchema.safeParse(raw);
  if (!result.success) {
    return NextResponse.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }
  const { q, sport, category, brand, minPrice, maxPrice, sort, page, limit } =
    result.data;

  // Start the Supabase query
  // no login needed; count: "exact" also returns how many rows match in total
  const supabase = await createClient();
  let query = supabase
    .from("products")
    .select(LIST_COLUMNS, { count: "exact" });

  // search text can match the name, brand or description
  if (q) {
    const term = cleanSearch(q);
    if (term) {
      query = query.or(
        `name.ilike.%${term}%,brand.ilike.%${term}%,description.ilike.%${term}%`,
      );
    }
  }

  // ilike without % is an exact match that ignores upper/lower case
  if (sport) query = query.ilike("sport", escapeLike(sport));
  if (category) query = query.ilike("category", escapeLike(category));

  // brand allows part of the name, so "bau" finds "Bauer"
  if (brand) query = query.ilike("brand", `%${escapeLike(brand)}%`);

  if (minPrice !== undefined) query = query.gte("price", minPrice);
  if (maxPrice !== undefined) query = query.lte("price", maxPrice);

  // Sorting
  if (sort === "price_asc") {
    query = query.order("price", { ascending: true });
  } else if (sort === "price_desc") {
    query = query.order("price", { ascending: false });
  } else if (sort === "name_asc") {
    query = query.order("name", { ascending: true });
  } else {
    // newest: latest release date first, products without one go last
    query = query.order("release_date", { ascending: false, nullsFirst: false });
  }
  // tie-breaker so products never swap places between pages
  query = query.order("id", { ascending: true });

  // page 1 with limit 12 is rows 0-11, page 2 is rows 12-23, and so on
  const from = (page - 1) * limit;
  const to = from + limit - 1;
  query = query.range(from, to);

  // Run the query
  const { data, error, count } = await query;

  // PGRST103 means the page is past the last result, which is just an empty page
  if (error && error.code !== "PGRST103") {
    return NextResponse.json(
      { error: "Could not load products." },
      { status: 500 },
    );
  }

  // Check the rows and send the result
  // every product must have the right fields, and price must be a number
  const products = productListSchema.safeParse(data ?? []);
  if (!products.success) {
    return NextResponse.json(
      { error: "Product data is not in the expected format." },
      { status: 500 },
    );
  }

  const total = count ?? 0;
  return NextResponse.json({
    products: products.data,
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
}