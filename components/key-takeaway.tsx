export function KeyTakeaway({ summary, label = 'Key takeaway', id }: { summary?: string; label?: string; id?: string }) {
  if (!summary?.trim()) return null;
  return <section id={id} className="takeaway" aria-label={label}><p className="eyebrow">{label}</p><p>{summary}</p></section>;
}
