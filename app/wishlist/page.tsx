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
    return <p className="p-6 text-gray-600">Loading your wishlist...</p>;
  }

  return (
    <main className="mx-auto max-w-5xl p-4 sm:p-6">
      <h1 className="mb-6 text-2xl font-bold sm:text-3xl">Your wishlist</h1>

      {error && <p className="mb-4 text-red-600">{error}</p>}

      {items.length === 0 ? (
        <p className="text-gray-600">Your wishlist is empty.</p>
      ) : (
        // grid of saved products, 1 column on phones and more on bigger screens
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-col overflow-hidden rounded-lg border border-gray-200"
            >
              {/* product image, links to the product page */}
              <Link
                href={`/products/${item.product_id}`}
                className="block h-48 bg-gray-100"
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
                  <p className="text-sm uppercase text-gray-500">
                    {item.products.brand}
                  </p>
                )}
                <Link
                  href={`/products/${item.product_id}`}
                  className="font-semibold hover:underline"
                >
                  {item.products?.name ?? "Product"}
                </Link>
                <p>${Number(item.products?.price ?? 0).toFixed(2)}</p>
                <button
                  type="button"
                  onClick={() => removeItem(item)}
                  disabled={busyId === item.id}
                  className="mt-auto self-start pt-2 text-sm text-red-600 hover:underline disabled:opacity-40"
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