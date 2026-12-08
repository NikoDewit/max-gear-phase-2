/*
 * Name: Douglas Dickens
 * Date: 2026-12-07
 *
 * The search and filter bar above the product grid. It takes the current filter values,
 * the sport and category lists for the dropdowns, a hideSport flag for sport pages, and two callbacks: onApply and onClear.
 *
 * It keeps what the user is typing in React state, so the page does not reload on every key press;
 * dropdowns apply right away, while text and price boxes apply when the user presses Apply or Enter.
 * Before applying it checks that the minimum price is not above the maximum. It outputs a form that stacks
 * on phones and spreads across the row on desktops.
 */
"use client";

import { useState, type SubmitEvent } from "react";
import { SORT_OPTIONS, type Sport } from "@/lib/catalog";

// every value is a string because it comes from (and goes back to) the URL
export type FilterValues = {
  q: string;
  sport: string;
  category: string;
  brand: string;
  minPrice: string;
  maxPrice: string;
  sort: string;
};

type ProductFiltersProps = {
  initial: FilterValues;
  sports: Sport[];
  categories: string[];
  hideSport?: boolean;
  onApply: (values: FilterValues) => void;
  onClear: () => void;
};

// shared look for every input and dropdown
const FIELD =
  "w-full rounded border border-line bg-surface px-3 py-2 text-sm focus:border-blaze-dark focus:outline-none";

export default function ProductFilters({
  initial,
  sports,
  categories,
  hideSport = false,
  onApply,
  onClear,
}: ProductFiltersProps) {
  // State
  const [values, setValues] = useState<FilterValues>(initial);
  const [message, setMessage] = useState("");

  // updates one field while the user types
  function setField(name: keyof FilterValues, value: string) {
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  // checks the price range, then hands the values to the parent
  function apply(next: FilterValues) {
    const min = Number(next.minPrice);
    const max = Number(next.maxPrice);
    if (next.minPrice && next.maxPrice && min > max) {
      setMessage("Minimum price must be less than the maximum price.");
      return;
    }
    setMessage("");
    onApply(next);
  }

  // dropdowns: save the choice and apply straight away
  function chooseAndApply(name: keyof FilterValues, value: string) {
    const next = { ...values, [name]: value };
    setValues(next);
    apply(next);
  }

  // text boxes: apply when the form is submitted (Apply button or Enter)
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    apply(values);
  }

  // Form
  return (
    <form
      onSubmit={handleSubmit}
      className="mb-6 rounded-lg border border-line bg-surface p-4"
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {/* search box */}
        <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">
          Search
          <input
            type="search"
            value={values.q}
            onChange={(e) => setField("q", e.target.value)}
            placeholder="Skates, jerseys, Bauer..."
            className={FIELD}
          />
        </label>

        {/* sport dropdown, hidden on sport pages because the sport is fixed */}
        {!hideSport && (
          <label className="flex flex-col gap-1 text-sm font-medium">
            Sport
            <select
              value={values.sport}
              onChange={(e) => chooseAndApply("sport", e.target.value)}
              className={FIELD}
            >
              <option value="">All sports</option>
              {sports.map((sport) => (
                <option key={sport.slug} value={sport.name}>
                  {sport.name}
                </option>
              ))}
            </select>
          </label>
        )}

        {/* category dropdown */}
        <label className="flex flex-col gap-1 text-sm font-medium">
          Category
          <select
            value={values.category}
            onChange={(e) => chooseAndApply("category", e.target.value)}
            className={FIELD}
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        {/* brand box */}
        <label className="flex flex-col gap-1 text-sm font-medium">
          Brand
          <input
            type="text"
            value={values.brand}
            onChange={(e) => setField("brand", e.target.value)}
            placeholder="Any brand"
            className={FIELD}
          />
        </label>

        {/* price range */}
        <div className="flex gap-2">
          <label className="flex flex-1 flex-col gap-1 text-sm font-medium">
            Min $
            <input
              type="number"
              min="0"
              step="1"
              inputMode="decimal"
              value={values.minPrice}
              onChange={(e) => setField("minPrice", e.target.value)}
              className={FIELD}
            />
          </label>
          <label className="flex flex-1 flex-col gap-1 text-sm font-medium">
            Max $
            <input
              type="number"
              min="0"
              step="1"
              inputMode="decimal"
              value={values.maxPrice}
              onChange={(e) => setField("maxPrice", e.target.value)}
              className={FIELD}
            />
          </label>
        </div>

        {/* sort dropdown */}
        <label className="flex flex-col gap-1 text-sm font-medium">
          Sort by
          <select
            value={values.sort}
            onChange={(e) => chooseAndApply("sort", e.target.value)}
            className={FIELD}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Buttons and messages */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          className="rounded bg-blaze-dark px-5 py-2 text-sm font-semibold text-on-accent hover:brightness-110"
        >
          Apply
        </button>
        <button
          type="button"
          onClick={onClear}
          className="rounded border border-line px-5 py-2 text-sm hover:bg-chalk"
        >
          Clear filters
        </button>
        {message && <p className="text-sm text-foul">{message}</p>}
      </div>
    </form>
  );
}
