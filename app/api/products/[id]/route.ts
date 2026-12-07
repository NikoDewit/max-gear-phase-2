// Name: Caelan Abugan
// Date: 2026-12-05
// Description: REST API route for one product's details page. GET takes the
// product id from the URL, like /api/products/5, and checks that it's a
// positive whole number. It looks the product up in Supabase along with every
// size it comes in and how many are in stock for each. Anyone can use it, even
// when logged out, since the catalogue is public. Everything comes back as
// JSON, with 400 for a bad id, 404 if the product doesn't exist, and 500 if the
// database has a problem.
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// columns we send back, plus every size and its stock
const PRODUCT_COLUMNS =
  "id, name, description, price, brand, sport, category, image_url, release_date, product_sizes (id, size, stock)";

// GET /api/products/[id]: send back one product with its sizes
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  // make sure the id in the url is a real number
  const { id } = await params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json(
      { error: "Please choose a valid product." },
      { status: 400 },
    );
  }

  // no login needed, anyone can look at products
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("id", productId)
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Could not load the product." },
      { status: 500 },
    );
  }
  if (!data) {
    return NextResponse.json(
      { error: "Product not found." },
      { status: 404 },
    );
  }
  return NextResponse.json({ product: data });
}