const feeds = [
  { name: 'Economic Times', category: 'Markets', url: 'https://economictimes.indiatimes.com/markets/stocks/rssfeeds/2146842.cms', enabled: true },
  { name: 'Mint', category: 'Markets', url: 'https://www.livemint.com/rss/markets', enabled: true },
  { name: 'Zerodha Pulse', category: 'Finance', url: 'https://pulse.zerodha.com/feed.php', enabled: true },
];

const googleQueries = [
  ['Google News - Stock Market', 'Markets', 'Indian stock market NSE BSE'],
  ['Google News - Business', 'Business', 'Indian business corporate news'],
  ['Google News - Economy', 'Economy', 'Indian economy RBI inflation GDP'],
  ['Google News - Finance', 'Finance', 'India financial news investment'],
  ['Google News - Banking', 'Banking', 'Indian banking sector news'],
];

for (const [name, category, query] of googleQueries) {
  feeds.push({
    name,
    category,
    url: `https://news.google.com/rss/search?q=${encodeURIComponent(`${query} when:3d`)}&hl=en-IN&gl=IN&ceid=IN:en`,
    enabled: true,
  });
}

module.exports = feeds;
