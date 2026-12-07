// Name: Caelan Abugan
// Date: 2026-12-04
// Description: REST API route for the logged-in user's shopping cart. GET
// takes no body and sends back every item in the user's cart with its product
// info. POST takes a product id, size, and quantity and adds it to the cart, or
// bumps up the quantity if that product and size are already in there. PUT
// takes a cart item id and a new quantity and saves it. DELETE takes a cart
// item id and removes it. Every method checks the user is logged in first with
// requireUser() and only ever touches that user's own cart rows. Everything
// comes back as JSON, with 401 if not logged in, 400 for bad input, 404 if the
// item isn't found, and 500 if the database has a problem.
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/roles";
import {
  cartAddSchema,
  cartRemoveSchema,
  cartUpdateSchema,
} from "@/lib/validation/cart";

// columns we send back, plus the product info for each item
const CART_COLUMNS =
  "id, product_id, size, quantity, products (name, price, image_url, brand)";

// GET /api/cart: send back the user's cart
export async function GET() {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from("cart_items")
    .select(CART_COLUMNS)
    .eq("user_id", auth.user.id)
    .order("id");

  if (error || !data) {
    return NextResponse.json(
      { error: "Could not load your cart." },
      { status: 500 },
    );
  }
  return NextResponse.json({ items: data });
}

// POST /api/cart: add a product in one size to the cart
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
  const result = cartAddSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }
  const { productId, size, quantity } = result.data;

  // see if this product and size are already in the cart
  // (the database only allows one row per user, product, and size)
  const { data: existing } = await auth.supabase
    .from("cart_items")
    .select("id, quantity")
    .eq("user_id", auth.user.id)
    .eq("product_id", productId)
    .eq("size", size)
    .maybeSingle();

  // already in the cart, so just add to the quantity
  if (existing) {
    const { data, error } = await auth.supabase
      .from("cart_items")
      .update({ quantity: existing.quantity + quantity })
      .eq("id", existing.id)
      .eq("user_id", auth.user.id)
      .select(CART_COLUMNS)
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: "Could not update your cart." },
        { status: 500 },
      );
    }
    return NextResponse.json({ item: data });
  }

  // not in the cart yet, so add a new row (user id comes from the session)
  const { data, error } = await auth.supabase
    .from("cart_items")
    .insert({ user_id: auth.user.id, product_id: productId, size, quantity })
    .select(CART_COLUMNS)
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Could not add to your cart." },
      { status: 500 },
    );
  }
  return NextResponse.json({ item: data }, { status: 201 });
}

// PUT /api/cart: change how many of an item are in the cart
export async function PUT(request: Request) {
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
  const result = cartUpdateSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }

  // save the new quantity, only on this user's own row
  const { data, error } = await auth.supabase
    .from("cart_items")
    .update({ quantity: result.data.quantity })
    .eq("id", result.data.itemId)
    .eq("user_id", auth.user.id)
    .select(CART_COLUMNS)
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Could not update your cart." },
      { status: 500 },
    );
  }
  if (!data) {
    return NextResponse.json(
      { error: "Cart item not found." },
      { status: 404 },
    );
  }
  return NextResponse.json({ item: data });
}

// DELETE /api/cart: take an item out of the cart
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
  const result = cartRemoveSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }

  // delete the row, only if it belongs to this user
  const { data, error } = await auth.supabase
    .from("cart_items")
    .delete()
    .eq("id", result.data.itemId)
    .eq("user_id", auth.user.id)
    .select("id");

  if (error) {
    return NextResponse.json(
      { error: "Could not remove the item." },
      { status: 500 },
    );
  }
  if (!data || data.length === 0) {
    return NextResponse.json(
      { error: "Cart item not found." },
      { status: 404 },
    );
  }
  return NextResponse.json({ removed: result.data.itemId });
}