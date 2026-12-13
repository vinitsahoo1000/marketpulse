import { Newspaper } from 'lucide-react';

export default function EmptyState({ title, message }) {
  return (
    <section className="empty-state">
      <Newspaper size={28} />
      <h2>{title}</h2>
      <p>{message}</p>
    </section>
  );
}
