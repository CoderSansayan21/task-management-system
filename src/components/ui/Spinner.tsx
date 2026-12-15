export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-ink-500" role="status">
      <span className="size-4 animate-spin rounded-full border-2 border-line border-t-brand-600" />
      <span>{label}</span>
    </span>
  );
}
