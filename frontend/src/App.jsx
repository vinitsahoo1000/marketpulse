import { useCallback, useEffect, useRef, useState } from 'react';
import Header from './components/Header';
import StatsCards from './components/StatsCards';
import SearchBar from './components/SearchBar';
import CategoryFilter from './components/CategoryFilter';
import SourceFilter from './components/SourceFilter';
import NewsList from './components/NewsList';
import Pagination from './components/Pagination';
import Footer from './components/Footer';
import {
  addBookmark,
  getBookmarks,
  getNews,
  getNewsSources,
  getNewsStats,
  getRefreshStatus,
  refreshNews,
  removeBookmark,
} from './services/api';

export default function App() {
  const [pageName, setPageName] = useState('news');
  const [category, setCategory] = useState('All News');
  const [source, setSource] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [newsPage, setNewsPage] = useState(1);
  const [bookmarkPage, setBookmarkPage] = useState(1);
  const [articles, setArticles] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [stats, setStats] = useState(null);
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [bookmarkBusy, setBookmarkBusy] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const newsController = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadStats = useCallback(async () => {
    try {
      const data = await getNewsStats();
      setStats(data);
      setIsRefreshing(Boolean(data.isFetching));
    } catch (error) {
      setError(error.message);
    }
  }, []);

  const loadSources = useCallback(async () => {
    try {
      const data = await getNewsSources();
      setSources(data.sources || []);
    } catch (error) {
      setError(error.message);
    }
  }, []);

  const loadNews = useCallback(async () => {
    if (newsController.current) newsController.current.abort();
    newsController.current = new AbortController();
    setLoading(true);
    setError('');
    try {
      const data = await getNews({
        page: newsPage,
        limit: 20,
        category,
        source,
        search: debouncedSearch,
      }, newsController.current.signal);
      setArticles(data.articles);
      setPagination(data.pagination);
    } catch (error) {
      if (error.name !== 'AbortError') setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [newsPage, category, source, debouncedSearch]);

  const loadBookmarks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getBookmarks(bookmarkPage);
      setBookmarks(data.articles);
      setPagination(data.pagination);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [bookmarkPage]);

  useEffect(() => {
    loadStats();
    loadSources();
  }, [loadStats, loadSources]);

  useEffect(() => {
    if (pageName === 'news') loadNews();
  }, [pageName, loadNews]);

  useEffect(() => {
    if (pageName === 'bookmarks') loadBookmarks();
  }, [pageName, loadBookmarks]);

  useEffect(() => {
    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') {
        loadStats();
        if (pageName === 'news') loadNews();
        else loadBookmarks();
      }
    };
    const interval = setInterval(refreshWhenVisible, 60000);
    document.addEventListener('visibilitychange', refreshWhenVisible);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', refreshWhenVisible);
    };
  }, [pageName, loadNews, loadBookmarks, loadStats]);

  const handleBookmark = async (article) => {
    if (bookmarkBusy === article.id) return;
    setBookmarkBusy(article.id);
    try {
      if (article.is_bookmarked) await removeBookmark(article.id);
      else await addBookmark(article.id);
      setArticles((items) => items.map((item) => item.id === article.id
        ? { ...item, is_bookmarked: article.is_bookmarked ? 0 : 1 }
        : item));
      setBookmarks((items) => article.is_bookmarked ? items.filter((item) => item.id !== article.id) : items);
      await loadStats();
      if (pageName === 'bookmarks') await loadBookmarks();
    } catch (error) {
      setError(error.message);
    } finally {
      setBookmarkBusy(null);
    }
  };

  const handleRefresh = async () => {
    if (isRefreshing) return;
    setError('');
    setNotice('');
    try {
      await refreshNews();
      setIsRefreshing(true);
    } catch (error) {
      setError(error.message);
      return;
    }

    const poll = setInterval(async () => {
      try {
        const status = await getRefreshStatus();
        setStats((current) => ({ ...current, isFetching: status.isFetching, successfulFeeds: status.successfulFeeds, failedFeeds: status.failedFeeds, lastRefresh: status.lastRefresh }));
        if (!status.isFetching) {
          clearInterval(poll);
          setIsRefreshing(false);
          await Promise.all([loadNews(), loadStats(), loadSources()]);
          if (status.failedFeeds > 0 && status.successfulFeeds > 0) setNotice('Refresh completed with some feed errors.');
          else if (status.successfulFeeds === 0) setNotice('All RSS feeds failed. Previously collected news remains available.');
          else setNotice('News refreshed successfully.');
        }
      } catch (error) {
        clearInterval(poll);
        setIsRefreshing(false);
        setError(error.message);
      }
    }, 3000);
  };

  const retry = () => pageName === 'news' ? loadNews() : loadBookmarks();

  return (
    <div className="app">
      <Header
        page={pageName}
        setPage={setPageName}
        isRefreshing={isRefreshing}
        onRefresh={handleRefresh}
        lastRefresh={stats?.lastRefresh}
      />
      <main className="main-content">
        <StatsCards stats={stats} />
        {pageName === 'news' ? (
          <>
            <section className="toolbar">
              <SearchBar value={search} onChange={setSearch} />
              <SourceFilter sources={sources} value={source} onChange={(value) => { setSource(value); setNewsPage(1); }} />
            </section>
            <CategoryFilter active={category} onChange={(value) => { setCategory(value); setNewsPage(1); }} />
          </>
        ) : (
          <div className="section-heading"><h1>Saved articles</h1><p>Your bookmarked financial news</p></div>
        )}
        {notice && <div className="notice"><span>{notice}</span><button onClick={() => setNotice('')}>Dismiss</button></div>}
        {error && (
          <div className="error-banner"><span>{error}</span><button onClick={retry}>Retry</button></div>
        )}
        {pageName === 'news' ? (
          <NewsList
            articles={articles}
            loading={loading}
            bookmarkBusy={bookmarkBusy}
            onBookmark={handleBookmark}
            emptyTitle={debouncedSearch ? 'No matching articles found' : 'No news available yet'}
            emptyMessage={debouncedSearch ? 'Try another company name or keyword.' : 'The first RSS refresh may still be in progress.'}
          />
        ) : (
          <NewsList
            articles={bookmarks}
            loading={loading}
            bookmarkBusy={bookmarkBusy}
            onBookmark={handleBookmark}
            emptyTitle="No bookmarked articles"
            emptyMessage="Save important news and it will appear here."
          />
        )}
        <Pagination
          pagination={pagination}
          onChange={pageName === 'news' ? setNewsPage : setBookmarkPage}
        />
      </main>
      <Footer />
    </div>
  );
}
