'use client';

export function PrintButton({ label = 'Save as PDF' }: { label?: string }) {
  return <button type="button" className="btn quiet no-print" onClick={() => window.print()}>{label}</button>;
}
