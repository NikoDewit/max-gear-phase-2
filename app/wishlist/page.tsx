// Name: Caelan Abugan
// Date: 2026-12-06
// Description: Wishlist page for MaxGear. It takes no inputs from the URL and
// loads the logged-in user's saved products from GET /api/wishlist when the
// page opens, sending logged-out users to the login page. It lists each saved
// product with its image, brand, name, and price, and keeps the list in React
// state. Clicking a product opens its details page, where the user can pick a
// size and add it to the cart. The Remove button sends a DELETE request to
// take the product off the wishlist, and the page shows loading and error
// messages so the user knows what's happening.
// The layout uses the shared Stadium Night colour tokens from globals.css.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

// shape of one wishlist item that comes back from the api
type WishlistItem = {
  id: number;
  product_id: number;
  products: {
    name: string;
    price: number;
    image_url: string | null;
    brand: string | null;
  } | null;
};

export default function WishlistPage() {
  const router = useRouter();

  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  // load the wishlist when the page opens
  useEffect(() => {
    async function loadWishlist() {
      try {
        const res = await fetch("/api/wishlist");

        // not logged in, so send them to the login page
        if (res.status === 401) {
          router.push("/login");
          return;
        }

        const json = await res.json();
        if (res.ok) setItems(json.items);
        else setError(json.error);
      } catch {
        setError("Could not load your wishlist.");
      } finally {
        setLoading(false);
      }
    }
    loadWishlist();
  }, [router]);

  // take a product off the wishlist
  async function removeItem(item: WishlistItem) {
    setBusyId(item.id);
    setError("");
    try {
      const res = await fetch("/api/wishlist", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: item.product_id }),
      });
      const json = await res.json();

      // drop it from the list so it disappears right away
      if (res.ok) {
        setItems((prev) => prev.filter((i) => i.id !== item.id));
      } else {
        setError(json.error);
      }
    } catch {
      setError("Could not remove the product.");
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return <p className="p-6 text-muted">Loading your wishlist...</p>;
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6">
      <h1 className="mb-6 text-2xl font-bold sm:text-3xl">Your wishlist</h1>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-foul/40 bg-foul/10 p-3 text-sm font-medium text-foul"
        >
          {error}
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-xl border border-line bg-surface p-10 text-center">
          <p className="font-medium text-ink">Your wishlist is empty.</p>
          <Link
            href="/shop"
            className="mt-4 inline-block rounded-lg bg-blaze-dark px-5 py-2.5 text-sm font-semibold text-on-accent hover:bg-blaze"
          >
            Browse the shop
          </Link>
        </div>
      ) : (
        // grid of saved products, 1 column on phones and more on bigger screens
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-col overflow-hidden rounded-lg border border-line bg-surface transition hover:shadow-md"
            >
              {/* product image, links to the product page */}
              <Link
                href={`/products/${item.product_id}`}
                className="block h-48 bg-chalk"
              >
                {item.products?.image_url && (
                  <img
                    src={item.products.image_url}
                    alt={item.products.name}
                    className="h-full w-full object-cover"
                  />
                )}
              </Link>

              {/* brand, name, price, and remove button */}
              <div className="flex flex-1 flex-col gap-1 p-4">
                {item.products?.brand && (
                  <p className="text-xs uppercase tracking-wide text-muted">
                    {item.products.brand}
                  </p>
                )}
                <Link
                  href={`/products/${item.product_id}`}
                  className="font-semibold text-ink hover:text-blaze-dark"
                >
                  {item.products?.name ?? "Product"}
                </Link>
                <p className="text-lg font-bold text-ink">
                  ${Number(item.products?.price ?? 0).toFixed(2)}
                </p>
                <button
                  type="button"
                  onClick={() => removeItem(item)}
                  disabled={busyId === item.id}
                  className="mt-auto self-start pt-2 text-sm font-medium text-foul hover:underline disabled:opacity-40"
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
