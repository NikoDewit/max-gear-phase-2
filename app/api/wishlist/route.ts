// Name: Caelan Abugan
// Date: 2026-12-04
// Description: REST API route for the logged-in user's wishlist. GET takes no
// body and sends back every product the user has saved, with its product info.
// POST takes a product id and saves it to the wishlist, or just sends back the
// saved row if that product is already on there. DELETE takes a product id and
// removes it from the wishlist. Every method checks the user is logged in first
// with requireUser() and only ever touches that user's own wishlist rows.
// Everything comes back as JSON, with 401 if not logged in, 400 for bad input,
// 404 if the product isn't on the wishlist, and 500 if the database has a
// problem.
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/roles";
import { wishlistSchema } from "@/lib/validation/cart";

// columns we send back, plus the product info for each saved product
const WISHLIST_COLUMNS =
  "id, product_id, products (name, price, image_url, brand)";

// GET /api/wishlist: send back the user's wishlist
export async function GET() {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from("wishlist_items")
    .select(WISHLIST_COLUMNS)
    .eq("user_id", auth.user.id)
    .order("id");

  if (error || !data) {
    return NextResponse.json(
      { error: "Could not load your wishlist." },
      { status: 500 },
    );
  }
  return NextResponse.json({ items: data });
}

// POST /api/wishlist: save a product to the wishlist
export async function POST(request: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  // read the json body, send back a 400 if it's broken
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  // check the input on the server
  const result = wishlistSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }
  const { productId } = result.data;

  // see if it's already saved
  // (the database only allows one row per user and product)
  const { data: existing } = await auth.supabase
    .from("wishlist_items")
    .select(WISHLIST_COLUMNS)
    .eq("user_id", auth.user.id)
    .eq("product_id", productId)
    .maybeSingle();

  // already saved, so just send it back
  if (existing) {
    return NextResponse.json({ item: existing });
  }

  // not saved yet, so add a new row (user id comes from the session)
  const { data, error } = await auth.supabase
    .from("wishlist_items")
    .insert({ user_id: auth.user.id, product_id: productId })
    .select(WISHLIST_COLUMNS)
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Could not save to your wishlist." },
      { status: 500 },
    );
  }
  return NextResponse.json({ item: data }, { status: 201 });
}

// DELETE /api/wishlist: take a product off the wishlist
export async function DELETE(request: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  // read the json body, send back a 400 if it's broken
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  // check the input on the server
  const result = wishlistSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }

  // delete the row, only if it belongs to this user
  const { data, error } = await auth.supabase
    .from("wishlist_items")
    .delete()
    .eq("product_id", result.data.productId)
    .eq("user_id", auth.user.id)
    .select("id");

  if (error) {
    return NextResponse.json(
      { error: "Could not remove the product." },
      { status: 500 },
    );
  }
  if (!data || data.length === 0) {
    return NextResponse.json(
      { error: "Product is not on your wishlist." },
      { status: 404 },
    );
  }
  return NextResponse.json({ removed: result.data.productId });
}