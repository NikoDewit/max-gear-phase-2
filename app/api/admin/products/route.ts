
/*
 * Name: Daniel Carpintero
 * Date: 2026-12-07
 * Description: This file provides REST API operations for MaxGear admin
 * product management. It accepts JSON requests containing product details,
 * product IDs, and size stock quantities. It verifies administrator access,
 * validates incoming data with Zod, and performs the requested operations
 * using the authenticated Supabase client. It outputs JSON responses
 * indicating successful operations or explaining validation, authorization,
 * and database errors.
 */

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/roles";
import {
  productSchema,
  productUpdateSchema,
  productDeleteSchema,
} from "@/lib/validation/products";

// GET /api/admin/products: retrieve products and their stock for administrators
export async function GET() {
  // Confirm that the requester is an administrator
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  // Retrieve products together with their associated sizes and stock
  const { data, error } = await auth.supabase
    .from("products")
    .select(`
      *,
      product_sizes (
        id,
        size,
        stock
      )
    `)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: "Could not retrieve products." },
      { status: 500 },
    );
  }

  return NextResponse.json({ products: data });
}

// POST /api/admin/products: create a product and its sizes
export async function POST(request: Request) {
  // Confirm that the requester is an administrator
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  // Read and validate the request body
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  const result = productSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }

  // Separate product details from its size and stock information
  const { sizes, ...productDetails } = result.data;

  // Insert the main product record
  const { data: product, error: productError } = await auth.supabase
    .from("products")
    .insert(productDetails)
    .select()
    .single();

  if (productError || !product) {
    return NextResponse.json(
      { error: "Could not create product." },
      { status: 500 },
    );
  }

  // Insert the product's available sizes and stock quantities
  const sizeRecords = sizes.map((item) => ({
    product_id: product.id,
    size: item.size,
    stock: item.stock,
  }));

  const { error: sizeError } = await auth.supabase
    .from("product_sizes")
    .insert(sizeRecords);

  // Remove the product if its size records could not be created
  if (sizeError) {
    await auth.supabase
      .from("products")
      .delete()
      .eq("id", product.id);

    return NextResponse.json(
      { error: "Product was not fully created. Please try again." },
      { status: 500 },
    );
  }

  return NextResponse.json(
    { message: "Product created successfully.", product },
    { status: 201 },
  );
}

// PUT /api/admin/products: update product details and stock
export async function PUT(request: Request) {
  // Confirm that the requester is an administrator
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  // Read and validate the request body
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  const result = productUpdateSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }

  // Separate the product ID, details, and stock information
  const { id, sizes, ...productDetails } = result.data;

  // Update the main product record
  const { data: product, error: productError } = await auth.supabase
    .from("products")
    .update(productDetails)
    .eq("id", id)
    .select()
    .maybeSingle();

  if (productError) {
    return NextResponse.json(
      { error: "Could not update product." },
      { status: 500 },
    );
  }

  if (!product) {
    return NextResponse.json(
      { error: "Product not found." },
      { status: 404 },
    );
  }

  // Retrieve the product's current sizes before reconciling inventory
  const { data: existingSizes, error: existingSizesError } =
    await auth.supabase
      .from("product_sizes")
      .select("id, size")
      .eq("product_id", id);

  if (existingSizesError || !existingSizes) {
    return NextResponse.json(
      { error: "Product details were saved, but existing sizes could not be retrieved." },
      { status: 500 },
    );
  }

  // Identify existing sizes that were removed from the submitted form
  const submittedSizes = new Set(
    sizes.map((item) => item.size.toLowerCase()),
  );

  const sizeIdsToDelete = existingSizes
    .filter((item) => !submittedSizes.has(item.size.toLowerCase()))
    .map((item) => item.id);

  // Update existing sizes or add new sizes
  const sizeRecords = sizes.map((item) => ({
    product_id: id,
    size: item.size,
    stock: item.stock,
  }));

  const { error: sizeError } = await auth.supabase
    .from("product_sizes")
    .upsert(sizeRecords, {
      onConflict: "product_id,size",
    });

  if (sizeError) {
    return NextResponse.json(
      { error: "Product details were saved, but stock could not be updated." },
      { status: 500 },
    );
  }

  // Delete sizes that were removed from the form
  if (sizeIdsToDelete.length > 0) {
    const { error: deleteSizesError } = await auth.supabase
      .from("product_sizes")
      .delete()
      .in("id", sizeIdsToDelete);

    if (deleteSizesError) {
      return NextResponse.json(
        { error: "Product was updated, but removed sizes could not be deleted." },
        { status: 500 },
      );
    }
  }

  return NextResponse.json({
    message: "Product updated successfully.",
    product,
  });
}

// DELETE /api/admin/products: delete a product and its associated sizes
export async function DELETE(request: Request) {
  // Confirm that the requester is an administrator
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  // Read and validate the product ID
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON." },
      { status: 400 },
    );
  }

  const result = productDeleteSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: result.error.issues[0].message },
      { status: 400 },
    );
  }

  // Delete the product; the database cascades the deletion to its sizes
  const { data, error } = await auth.supabase
    .from("products")
    .delete()
    .eq("id", result.data.id)
    .select("id")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Could not delete product." },
      { status: 500 },
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Product not found." },
      { status: 404 },
    );
  }

  return NextResponse.json({
    message: "Product deleted successfully.",
    id: data.id,
  });
}
