import Link from "next/link";

// Pages that already exist in the app
const links = [
  { href: "/login", label: "Log in" },
  { href: "/signup", label: "Sign up" },
  { href: "/profile", label: "Profile" },
  { href: "/cart", label: "Cart" },
  { href: "/wishlist", label: "Wishlist" },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl p-4 sm:p-6">
      {/* Heading */}
      <h1 className="mb-2 text-2xl font-bold sm:text-3xl">MaxGear</h1>
      <p className="mb-6 text-gray-600">Sporting goods for every season.</p>

      {/* Temporary navigation to existing pages */}
      <ul className="flex flex-wrap gap-4">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="font-semibold hover:underline">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
