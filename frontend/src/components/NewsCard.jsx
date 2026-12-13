import { Bookmark, BookmarkCheck, ExternalLink } from 'lucide-react';
import { formatRelativeTime } from '../utils/date.utils';

export default function NewsCard({ article, busy, onBookmark }) {
  return (
    <article className="news-card">
      <div className="news-card-top">
        <span className="category-label">{article.category}</span>
        <button
          className={article.is_bookmarked ? 'bookmark-button saved' : 'bookmark-button'}
          disabled={busy}
          onClick={() => onBookmark(article)}
          aria-label={article.is_bookmarked ? 'Remove bookmark' : 'Bookmark article'}
        >
          {article.is_bookmarked ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
        </button>
      </div>
      <h2>{article.title}</h2>
      {article.description && <p className="news-description">{article.description}</p>}
      <div className="news-meta"><strong>{article.source}</strong><span aria-hidden="true">·</span><time>{formatRelativeTime(article.published_at)}</time></div>
      <a className="read-link" href={article.url} target="_blank" rel="noopener noreferrer">
        Read Article <ExternalLink size={15} />
      </a>
    </article>
  );
}
