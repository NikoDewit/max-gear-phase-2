/*
 * Name: Douglas Dickens
 * Date: 2026-12-07
 *
 * Previous and Next buttons for moving between pages of products.
 * It takes the current page number, the total number of pages, and an onChange callback.
 *
 * It disables Previous on the first page and Next on the last page so the user can't go out of range.
 * It outputs nothing at all when everything fits on one page, otherwise a small bar showing "Page X of Y".
 */
type PaginationProps = {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
};

// shared look for both buttons
const BUTTON =
  "rounded border border-line bg-surface px-4 py-2 text-sm hover:bg-chalk disabled:cursor-not-allowed disabled:opacity-40";

export default function Pagination({
  page,
  totalPages,
  onChange,
}: PaginationProps) {
  // nothing to page through
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Product pages"
      className="mt-8 flex items-center justify-center gap-4"
    >
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className={BUTTON}
      >
        Previous
      </button>
      <span className="text-sm text-muted">
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        className={BUTTON}
      >
        Next
      </button>
    </nav>
  );
}
