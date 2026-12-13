const cron = require('node-cron');
const rss = require('./rss.service');

let refreshStarted = false;

const startScheduler = () => {
  cron.schedule('*/15 * * * *', () => {
    rss.fetchAllNews().catch((error) => console.error('Scheduled refresh failed:', error.message));
  });

  cron.schedule('0 3 * * *', () => {
    const removed = rss.cleanupOldNews();
    console.log(`Cleanup removed ${removed} old articles`);
  }, { timezone: 'Asia/Kolkata' });

  if (!refreshStarted) {
    refreshStarted = true;
    rss.cleanupOldNews();
    rss.fetchAllNews().catch((error) => console.error('Initial refresh failed:', error.message));
  }
};

module.exports = { startScheduler };
