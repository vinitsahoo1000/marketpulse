import NewsCard from './NewsCard';
import LoadingSkeleton from './LoadingSkeleton';
import EmptyState from './EmptyState';

export default function NewsList({ articles, loading, bookmarkBusy, onBookmark, emptyTitle, emptyMessage }) {
  if (loading) return <LoadingSkeleton />;
  if (!articles.length) return <EmptyState title={emptyTitle} message={emptyMessage} />;
  return (
    <section className="news-grid">
      {articles.map((article) => (
        <NewsCard key={article.id} article={article} busy={bookmarkBusy === article.id} onBookmark={onBookmark} />
      ))}
    </section>
  );
}
