import { Bookmark, Newspaper, RefreshCw } from 'lucide-react';
import { formatRelativeTime } from '../utils/date.utils';

export default function Header({ page, setPage, isRefreshing, onRefresh, lastRefresh }) {
  return (
    <header className="header">
      <div className="header-inner">
        <button className="brand" onClick={() => setPage('news')} aria-label="Go to news">
          <span className="brand-mark"><Newspaper size={21} /></span>
          <span>
            <strong>MarketPulse India</strong>
            <small>Indian Markets &amp; Finance</small>
          </span>
        </button>
        <nav className="nav-actions" aria-label="Primary navigation">
          <button className={page === 'news' ? 'nav-button active' : 'nav-button'} onClick={() => setPage('news')}>
            <Newspaper size={17} /><span>News</span>
          </button>
          <button className={page === 'bookmarks' ? 'nav-button active' : 'nav-button'} onClick={() => setPage('bookmarks')}>
            <Bookmark size={17} /><span>Bookmarks</span>
          </button>
          <button className="refresh-button" onClick={onRefresh} disabled={isRefreshing}>
            <RefreshCw size={17} className={isRefreshing ? 'spin' : ''} />
            <span>{isRefreshing ? 'Refreshing' : 'Refresh'}</span>
          </button>
        </nav>
        <div className="refresh-status">
          {lastRefresh ? `Updated ${formatRelativeTime(lastRefresh)}` : 'Awaiting first refresh'}
        </div>
      </div>
    </header>
  );
}
