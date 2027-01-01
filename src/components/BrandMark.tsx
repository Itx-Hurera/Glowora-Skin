export function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <span className="brandmark" aria-hidden="true">
      <svg viewBox="0 0 48 48" width={size} height={size}>
        <path
          d="M38 7C19 8 8 17 9 31c1 8 8 11 14 7C34 29 38 7 38 7Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.8"
        />
        <path
          d="M8 41c8-12 15-19 26-27M18 28l-1-9m8 2 8 1"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
