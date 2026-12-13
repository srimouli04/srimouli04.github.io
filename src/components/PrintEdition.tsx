'use client';

export function PrintEdition() {
  return <button type="button" className="print-edition" onClick={() => window.print()}>Print / PDF</button>;
}
