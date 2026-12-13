import { Bookmark, Building2, Newspaper } from 'lucide-react';

export default function StatsCards({ stats }) {
  const cards = [
    [Newspaper, 'Total articles', stats?.totalArticles ?? 0],
    [Building2, 'News sources', stats?.totalSources ?? 0],
    [Bookmark, 'Saved articles', stats?.totalBookmarks ?? 0],
  ];
  return (
    <section className="stats-grid" aria-label="Dashboard statistics">
      {cards.map(([Icon, label, value]) => (
        <article className="stat-card" key={label}>
          <span className="stat-icon"><Icon size={18} /></span>
          <div><strong>{value}</strong><span>{label}</span></div>
        </article>
      ))}
    </section>
  );
}
