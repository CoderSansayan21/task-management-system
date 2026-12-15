import { Button } from "@/components/ui/Button";

type PaginationProps = {
  page: number;
  totalPages: number;
  total: number;
  onPageChange: (page: number) => void;
};

export function Pagination({ page, totalPages, total, onPageChange }: PaginationProps) {
  if (total === 0) return null;

  return (
    <nav className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between" aria-label="Task pagination">
      <p className="text-sm text-ink-500">
        Page <span className="font-semibold text-ink-800">{page}</span> of {totalPages || 1} · {total} {total === 1 ? "task" : "tasks"}
      </p>
      <div className="flex gap-2">
        <Button variant="ghost" className="border border-line" onClick={() => onPageChange(page - 1)} disabled={page <= 1}>
          ← Previous
        </Button>
        <Button variant="ghost" className="border border-line" onClick={() => onPageChange(page + 1)} disabled={page >= totalPages}>
          Next →
        </Button>
      </div>
    </nav>
  );
}
