'use client';

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="mono-meta tap border border-ink px-5 print:hidden">
      Print or save as PDF
    </button>
  );
}
