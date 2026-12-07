
/*
 * Name: Daniel Carpintero
 * Date: 2026-12-07
 * Description: This file creates the MaxGear administrator product dashboard
 * and product creation form. It accepts product information, including names,
 * descriptions, prices, brands, categories, image URLs, release dates, sizes,
 * and stock quantities. It processes form submissions using React state,
 * Zod validation, and asynchronous requests to the protected admin products
 * API. It outputs a responsive dashboard where administrators can create
 * products, review inventory, and receive loading, success, and error feedback.
 */

"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import LogoutButton from "@/components/LogoutButton";
import { productSchema } from "@/lib/validation/products";

// Product information returned by the admin products API
type ProductSize = {
  id: number;
  size: string;
  stock: number;
};

type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number | string;
  brand: string | null;
  sport: string | null;
  category: string | null;
  image_url: string | null;
  release_date: string | null;
  created_at: string;
  product_sizes: ProductSize[];
};

// Form values are strings because HTML inputs return strings
type ProductFormValues = {
  name: string;
  description: string;
  price: string;
  brand: string;
  sport: string;
  category: string;
  image_url: string;
  release_date: string;
  sizes: {
    size: string;
    stock: string;
  }[];
};

// Initial values used when opening or resetting the product form
const initialFormValues: ProductFormValues = {
  name: "",
  description: "",
  price: "",
  brand: "",
  sport: "",
  category: "",
  image_url: "",
  release_date: "",
  sizes: [{ size: "", stock: "" }],
};

export default function AdminPage() {
  // Store products retrieved from the admin API
  const [products, setProducts] = useState<Product[]>([]);

  // Track dashboard loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Track the values entered into the product form
  const [formValues, setFormValues] =
    useState<ProductFormValues>(initialFormValues);

  // Track product submission feedback
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  // Retrieve products and stock from the protected API
  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/products");
      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.error ?? "Could not load products.");
      }

      setProducts(body.products);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Load products when the dashboard first opens
  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // Calculate the total stock across all sizes of a product
  function getTotalStock(sizes: ProductSize[]) {
    return sizes.reduce((total, item) => total + item.stock, 0);
  }

  // Update a single product form field
  function handleInputChange(
    field: keyof Omit<ProductFormValues, "sizes">,
    value: string,
  ) {
    setFormValues((current) => ({
      ...current,
      [field]: value,
    }));
  }

  // Update one size or stock entry without changing the other entries
  function handleSizeChange(
    index: number,
    field: "size" | "stock",
    value: string,
  ) {
    setFormValues((current) => ({
      ...current,
      sizes: current.sizes.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: value }
          : item,
      ),
    }));
  }

  // Add another size and stock entry to the product
  function addSize() {
    setFormValues((current) => ({
      ...current,
      sizes: [...current.sizes, { size: "", stock: "" }],
    }));
  }

  // Remove a size entry while keeping at least one available row
  function removeSize(index: number) {
    setFormValues((current) => ({
      ...current,
      sizes: current.sizes.filter(
        (_, itemIndex) => itemIndex !== index,
      ),
    }));
  }

  // Validate and submit a new product to the admin API
  async function handleProductSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setFormError("");
    setFormSuccess("");

    // Validate all product information using the shared Zod schema
    const validation = productSchema.safeParse(formValues);

    if (!validation.success) {
      setFormError(validation.error.issues[0].message);
      return;
    }

    setSubmitting(true);

    try {
      // Send validated product information to the protected API
      const response = await fetch("/api/admin/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(validation.data),
      });

      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.error ?? "Could not create the product.");
      }

      // Reset the form after successful product creation
      setFormValues(initialFormValues);
      setFormSuccess("Product created successfully!");

      // Refresh the product catalogue to show the new product
      await loadProducts();
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Something went wrong while creating the product.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      {/* Dashboard heading and account actions */}
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-zinc-500">
            MaxGear Administration
          </p>

          <h1 className="mt-1 text-3xl font-bold text-zinc-900">
            Product Management
          </h1>

          <p className="mt-2 text-sm text-zinc-600">
            Create products and review your store inventory.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={loadProducts}
            disabled={loading}
            className="rounded border border-zinc-300 px-4 py-2 text-sm font-medium hover:bg-zinc-100 disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>

          <LogoutButton />
        </div>
      </header>

      {/* Add product form */}
      <section className="mb-10 rounded-lg border border-zinc-200 bg-white p-6">
        <h2 className="mb-2 text-xl font-semibold text-zinc-900">
          Add New Product
        </h2>

        <p className="mb-6 text-sm text-zinc-600">
          Enter the product information and its available sizes and stock.
        </p>

        <form onSubmit={handleProductSubmit} className="space-y-6">
          {/* Main product information */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="product-name"
                className="mb-1 block text-sm font-medium text-zinc-700"
              >
                Product Name *
              </label>

              <input
                id="product-name"
                type="text"
                required
                maxLength={150}
                value={formValues.name}
                onChange={(event) =>
                  handleInputChange("name", event.target.value)
                }
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
                placeholder="Enter product name"
              />
            </div>

            <div>
              <label
                htmlFor="product-price"
                className="mb-1 block text-sm font-medium text-zinc-700"
              >
                Price *
              </label>

              <input
                id="product-price"
                type="number"
                required
                min="0"
                step="0.01"
                value={formValues.price}
                onChange={(event) =>
                  handleInputChange("price", event.target.value)
                }
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
                placeholder="499.99"
              />
            </div>

            <div>
              <label
                htmlFor="product-brand"
                className="mb-1 block text-sm font-medium text-zinc-700"
              >
                Brand
              </label>

              <input
                id="product-brand"
                type="text"
                maxLength={100}
                value={formValues.brand}
                onChange={(event) =>
                  handleInputChange("brand", event.target.value)
                }
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
                placeholder="Enter brand"
              />
            </div>

            <div>
              <label
                htmlFor="product-sport"
                className="mb-1 block text-sm font-medium text-zinc-700"
              >
                Sport
              </label>

              <input
                id="product-sport"
                type="text"
                maxLength={100}
                value={formValues.sport}
                onChange={(event) =>
                  handleInputChange("sport", event.target.value)
                }
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
                placeholder="e.g. Skiing"
              />
            </div>

            <div>
              <label
                htmlFor="product-category"
                className="mb-1 block text-sm font-medium text-zinc-700"
              >
                Category
              </label>

              <input
                id="product-category"
                type="text"
                maxLength={100}
                value={formValues.category}
                onChange={(event) =>
                  handleInputChange("category", event.target.value)
                }
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
                placeholder="e.g. Skis"
              />
            </div>

            <div>
              <label
                htmlFor="product-release-date"
                className="mb-1 block text-sm font-medium text-zinc-700"
              >
                Release Date
              </label>

              <input
                id="product-release-date"
                type="date"
                value={formValues.release_date}
                onChange={(event) =>
                  handleInputChange("release_date", event.target.value)
                }
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="product-image"
                className="mb-1 block text-sm font-medium text-zinc-700"
              >
                Image URL
              </label>

              <input
                id="product-image"
                type="url"
                value={formValues.image_url}
                onChange={(event) =>
                  handleInputChange("image_url", event.target.value)
                }
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
                placeholder="https://example.com/product-image.jpg"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="product-description"
                className="mb-1 block text-sm font-medium text-zinc-700"
              >
                Description
              </label>

              <textarea
                id="product-description"
                rows={4}
                maxLength={2000}
                value={formValues.description}
                onChange={(event) =>
                  handleInputChange("description", event.target.value)
                }
                className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
                placeholder="Describe the product..."
              />
            </div>
          </div>

          {/* Product sizes and stock quantities */}
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-zinc-900">
                  Sizes and Inventory *
                </h3>

                <p className="text-sm text-zinc-500">
                  Add each available size and its stock quantity.
                </p>
              </div>

              <button
                type="button"
                onClick={addSize}
                className="rounded border border-zinc-300 px-3 py-2 text-sm font-medium hover:bg-zinc-100"
              >
                + Add Size
              </button>
            </div>

            <div className="space-y-3">
              {formValues.sizes.map((item, index) => (
                <div
                  key={index}
                  className="flex flex-col gap-3 rounded-md border border-zinc-200 p-3 sm:flex-row"
                >
                  <div className="flex-1">
                    <label
                      htmlFor={`size-${index}`}
                      className="mb-1 block text-xs font-medium text-zinc-600"
                    >
                      Size *
                    </label>

                    <input
                      id={`size-${index}`}
                      type="text"
                      required
                      maxLength={30}
                      value={item.size}
                      onChange={(event) =>
                        handleSizeChange(
                          index,
                          "size",
                          event.target.value,
                        )
                      }
                      className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
                      placeholder="e.g. Large or 170 cm"
                    />
                  </div>

                  <div className="sm:w-40">
                    <label
                      htmlFor={`stock-${index}`}
                      className="mb-1 block text-xs font-medium text-zinc-600"
                    >
                      Stock Quantity *
                    </label>

                    <input
                      id={`stock-${index}`}
                      type="number"
                      required
                      min="0"
                      step="1"
                      value={item.stock}
                      onChange={(event) =>
                        handleSizeChange(
                          index,
                          "stock",
                          event.target.value,
                        )
                      }
                      className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm"
                      placeholder="0"
                    />
                  </div>

                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={() => removeSize(index)}
                      disabled={formValues.sizes.length === 1}
                      className="rounded border border-red-200 px-3 py-2 text-sm text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Product submission feedback */}
          {formError && (
            <div
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {formError}
            </div>
          )}

          {formSuccess && (
            <div
              role="status"
              className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700"
            >
              {formSuccess}
            </div>
          )}

          {/* Submit the new product */}
          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-zinc-900 px-5 py-3 text-sm font-semibold text-white hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "Creating Product..." : "Create Product"}
          </button>
        </form>
      </section>

      {/* Product catalogue and inventory */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-zinc-900">
            Products
          </h2>

          <span className="text-sm text-zinc-500">
            {products.length} products
          </span>
        </div>

        {/* Loading state */}
        {loading && (
          <p className="rounded-lg border border-zinc-200 p-8 text-center text-zinc-600">
            Loading products...
          </p>
        )}

        {/* Error state */}
        {!loading && error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-6">
            <p className="text-sm text-red-700">{error}</p>

            <button
              type="button"
              onClick={loadProducts}
              className="mt-3 rounded bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && products.length === 0 && (
          <div className="rounded-lg border border-zinc-200 p-10 text-center">
            <h3 className="font-semibold text-zinc-900">
              No products found
            </h3>

            <p className="mt-2 text-sm text-zinc-600">
              Your product catalogue is currently empty.
            </p>
          </div>
        )}

        {/* Product list */}
        {!loading && !error && products.length > 0 && (
          <div className="overflow-hidden rounded-lg border border-zinc-200">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] divide-y divide-zinc-200 text-left">
                <thead className="bg-zinc-50">
                  <tr>
                    <th className="px-5 py-3 text-xs font-semibold uppercase text-zinc-600">
                      Product
                    </th>

                    <th className="px-5 py-3 text-xs font-semibold uppercase text-zinc-600">
                      Brand / Category
                    </th>

                    <th className="px-5 py-3 text-xs font-semibold uppercase text-zinc-600">
                      Price
                    </th>

                    <th className="px-5 py-3 text-xs font-semibold uppercase text-zinc-600">
                      Stock by Size
                    </th>

                    <th className="px-5 py-3 text-xs font-semibold uppercase text-zinc-600">
                      Total Stock
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-zinc-200 bg-white">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-zinc-50">
                      <td className="px-5 py-4">
                        <p className="font-medium text-zinc-900">
                          {product.name}
                        </p>

                        <p className="mt-1 text-xs text-zinc-500">
                          ID: {product.id}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-zinc-600">
                        <p>{product.brand ?? "No brand"}</p>

                        <p className="mt-1 text-xs text-zinc-500">
                          {product.category ?? "No category"}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm font-medium text-zinc-900">
                        ${Number(product.price).toFixed(2)}
                      </td>

                      <td className="px-5 py-4 text-sm text-zinc-600">
                        {product.product_sizes.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {product.product_sizes.map((item) => (
                              <span
                                key={item.id}
                                className="rounded bg-zinc-100 px-2 py-1 text-xs"
                              >
                                {item.size}: {item.stock}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-zinc-400">
                            No sizes
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-zinc-900">
                        {getTotalStock(product.product_sizes)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
