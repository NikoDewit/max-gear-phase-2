// Name: Caelan Abugan
// Date: 2026-12-05
// Description: Product details page for MaxGear. It takes the product id from
// the URL, like /products/5, and loads that product from /api/products/[id]
// when the page opens. It shows the product's image, name, brand, price,
// description, release date, and every size with its stock, and lets the user
// pick a size with React state. The Add to cart and Add to wishlist buttons
// send POST requests to /api/cart and /api/wishlist, and logged-out users are
// sent to the login page. It shows a loading message while waiting and a
// message after each action so the user knows if it worked. The page is
// wrapped in Suspense because it reads the id from the URL at runtime.
// The layout uses the shared Stadium Night colour tokens from globals.css.
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

// shape of the data that comes back from the api
type ProductSize = { id: number; size: string; stock: number };
type Product = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  brand: string | null;
  sport: string | null;
  category: string | null;
  image_url: string | null;
  release_date: string | null;
  product_sizes: ProductSize[];
};

// the page itself, wrapped in suspense since it reads the id from the url
export default function ProductPage() {
  return (
    <Suspense fallback={<p className="p-6 text-muted">Loading product...</p>}>
      <ProductDetails />
    </Suspense>
  );
}

// loads and shows the product
function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [size, setSize] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  // load the product when the page opens
  useEffect(() => {
    async function loadProduct() {
      try {
        const res = await fetch(`/api/products/${id}`);
        const json = await res.json();
        if (res.ok) setProduct(json.product);
        else setError(json.error);
      } catch {
        setError("Could not load the product.");
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [id]);

  // sends a POST to the cart or wishlist api and shows the result
  async function send(url: string, body: object, success: string) {
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      // not logged in, so send them to the login page
      if (res.status === 401) {
        router.push("/login");
        return;
      }

      const json = await res.json();
      setMessage(res.ok ? success : json.error);
    } catch {
      setMessage("Something went wrong, please try again.");
    } finally {
      setBusy(false);
    }
  }

  // add one of the picked size to the cart
  function addToCart() {
    if (!product) return;
    if (!size) {
      setMessage("Please choose a size.");
      return;
    }
    send(
      "/api/cart",
      { productId: product.id, size, quantity: 1 },
      "Added to your cart.",
    );
  }

  // save the product to the wishlist
  function addToWishlist() {
    if (!product) return;
    send("/api/wishlist", { productId: product.id }, "Saved to your wishlist.");
  }

  if (loading) {
    return <p className="p-6 text-muted">Loading product...</p>;
  }
  if (error || !product) {
    return (
      <main className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6">
        <div
          role="alert"
          className="rounded-lg border border-foul/40 bg-foul/10 p-4 text-sm font-medium text-foul"
        >
          {error || "Product not found."}
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6">
      <div className="grid gap-8 md:grid-cols-2">
        {/* product image */}
        <div className="overflow-hidden rounded-xl border border-line bg-chalk">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-80 items-center justify-center text-muted">
              No image
            </div>
          )}
        </div>

        {/* product info */}
        <div className="flex flex-col gap-4">
          <div>
            {product.brand && (
              <p className="text-sm uppercase tracking-wide text-muted">
                {product.brand}
              </p>
            )}
            <h1 className="text-2xl font-bold sm:text-3xl">{product.name}</h1>
            <p className="mt-2 text-xl font-bold text-ink">
              ${Number(product.price).toFixed(2)}
            </p>
          </div>

          {product.description && (
            <p className="text-ink">{product.description}</p>
          )}

          {product.release_date && (
            <p className="text-sm text-muted">
              Released: {product.release_date}
            </p>
          )}

          {/* size picker, sizes with no stock can't be picked */}
          <div>
            <p className="mb-2 font-medium text-ink">Size</p>
            <div className="flex flex-wrap gap-2">
              {product.product_sizes.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  disabled={s.stock === 0}
                  onClick={() => setSize(s.size)}
                  className={`rounded border px-4 py-2 text-sm ${
                    size === s.size
                      ? "border-blaze-dark bg-blaze-dark text-on-accent"
                      : "border-line bg-surface text-ink hover:border-blaze"
                  } disabled:cursor-not-allowed disabled:opacity-40`}
                >
                  {s.size}
                  {s.stock === 0 && " (out of stock)"}
                </button>
              ))}
            </div>
          </div>

          {/* cart and wishlist buttons */}
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={addToCart}
              disabled={busy}
              className="rounded-lg bg-blaze-dark px-6 py-3 font-semibold text-on-accent transition hover:bg-blaze disabled:opacity-50"
            >
              Add to cart
            </button>
            <button
              type="button"
              onClick={addToWishlist}
              disabled={busy}
              className="rounded-lg border border-line bg-surface px-6 py-3 font-semibold text-ink transition hover:border-blaze hover:text-blaze-dark disabled:opacity-50"
            >
              Add to wishlist
            </button>
          </div>

          {message && (
            <p role="status" className="text-sm font-medium text-ink">
              {message}
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
