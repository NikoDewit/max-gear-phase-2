// Name: Caelan Abugan
// Date: 2026-12-06
// Description: Shopping cart page for MaxGear. It takes no inputs from the URL
// and loads the logged-in user's cart from GET /api/cart when the page opens,
// sending logged-out users to the login page. It lists each item with its
// image, name, size, price, and quantity, and keeps the items in React state.
// The + and - buttons send a PUT request to change the quantity, and Remove
// sends a DELETE request to take the item out. It adds up price times quantity
// for every item to show the cart total, and shows loading and error messages
// so the user knows what's happening.
// The layout uses the shared Stadium Night colour tokens from globals.css.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

// shape of one cart item that comes back from the api
type CartItem = {
  id: number;
  product_id: number;
  size: string;
  quantity: number;
  products: {
    name: string;
    price: number;
    image_url: string | null;
    brand: string | null;
  } | null;
};

export default function CartPage() {
  const router = useRouter();

  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  // load the cart when the page opens
  useEffect(() => {
    async function loadCart() {
      try {
        const res = await fetch("/api/cart");

        // not logged in, so send them to the login page
        if (res.status === 401) {
          router.push("/login");
          return;
        }

        const json = await res.json();
        if (res.ok) setItems(json.items);
        else setError(json.error);
      } catch {
        setError("Could not load your cart.");
      } finally {
        setLoading(false);
      }
    }
    loadCart();
  }, [router]);

  // change how many of an item are in the cart
  async function changeQuantity(item: CartItem, quantity: number) {
    if (quantity < 1) return;
    setBusyId(item.id);
    setError("");
    try {
      const res = await fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: item.id, quantity }),
      });
      const json = await res.json();

      // swap in the updated item so the page shows the new quantity
      if (res.ok) {
        setItems((prev) => prev.map((i) => (i.id === item.id ? json.item : i)));
      } else {
        setError(json.error);
      }
    } catch {
      setError("Could not update your cart.");
    } finally {
      setBusyId(null);
    }
  }

  // take an item out of the cart
  async function removeItem(item: CartItem) {
    setBusyId(item.id);
    setError("");
    try {
      const res = await fetch("/api/cart", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId: item.id }),
      });
      const json = await res.json();

      // drop it from the list so it disappears right away
      if (res.ok) {
        setItems((prev) => prev.filter((i) => i.id !== item.id));
      } else {
        setError(json.error);
      }
    } catch {
      setError("Could not remove the item.");
    } finally {
      setBusyId(null);
    }
  }

  // add up price x quantity for every item
  const total = items.reduce(
    (sum, item) => sum + Number(item.products?.price ?? 0) * item.quantity,
    0,
  );

  if (loading) {
    return <p className="p-6 text-muted">Loading your cart...</p>;
  }

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 p-4 sm:p-6">
      <h1 className="mb-6 text-2xl font-bold sm:text-3xl">Your cart</h1>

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
          <p className="font-medium text-ink">Your cart is empty.</p>
          <Link
            href="/shop"
            className="mt-4 inline-block rounded-lg bg-blaze-dark px-5 py-2.5 text-sm font-semibold text-on-accent hover:bg-blaze"
          >
            Browse the shop
          </Link>
        </div>
      ) : (
        <>
          {/* list of cart items */}
          <ul className="flex flex-col gap-4">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-4 sm:flex-row sm:items-center"
              >
                {/* product image */}
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-chalk">
                  {item.products?.image_url && (
                    <img
                      src={item.products.image_url}
                      alt={item.products.name}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>

                {/* name, size, and price */}
                <div className="flex-1">
                  <Link
                    href={`/products/${item.product_id}`}
                    className="font-semibold text-ink hover:text-blaze-dark"
                  >
                    {item.products?.name ?? "Product"}
                  </Link>
                  <p className="text-sm text-muted">Size: {item.size}</p>
                  <p className="text-sm font-semibold text-ink">
                    ${Number(item.products?.price ?? 0).toFixed(2)}
                  </p>
                </div>

                {/* quantity buttons */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => changeQuantity(item, item.quantity - 1)}
                    disabled={busyId === item.id || item.quantity <= 1}
                    className="h-8 w-8 rounded border border-line bg-chalk text-ink hover:border-blaze disabled:opacity-40"
                  >
                    -
                  </button>
                  <span className="w-6 text-center text-ink">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => changeQuantity(item, item.quantity + 1)}
                    disabled={busyId === item.id}
                    className="h-8 w-8 rounded border border-line bg-chalk text-ink hover:border-blaze disabled:opacity-40"
                  >
                    +
                  </button>
                </div>

                {/* remove button */}
                <button
                  type="button"
                  onClick={() => removeItem(item)}
                  disabled={busyId === item.id}
                  className="text-sm font-medium text-foul hover:underline disabled:opacity-40"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>

          {/* cart total */}
          <div className="mt-6 flex justify-end rounded-xl border border-line bg-surface p-4 text-xl font-semibold text-ink">
            Total: ${total.toFixed(2)}
          </div>
        </>
      )}
    </main>
  );
}
