const cron = require('node-cron');
const { crawlKboStats } = require('./kboCrawler');
const { settleMaturedSubscriptions } = require('./settlement');

function startCronJobs() {
  // 매일 00:10 KBO 크롤링
  cron.schedule('10 0 * * *', crawlKboStats, { timezone: 'Asia/Seoul' });

  // 매일 00:30 만기 정산
  cron.schedule('30 0 * * *', settleMaturedSubscriptions, { timezone: 'Asia/Seoul' });

  console.log('Cron jobs registered (KBO sync: 00:10, Settlement: 00:30 KST)');
}

module.exports = { startCronJobs };
