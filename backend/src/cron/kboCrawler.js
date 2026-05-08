const puppeteer = require('puppeteer');
const cheerio = require('cheerio');
const prisma = require('../lib/prisma');

const KBO_URL =
  'https://www.koreabaseball.com/Record/TeamRank/TeamRankDaily.aspx';

const TEAM_NAME_MAP = {
  'KIA': 'KIA 타이거즈',
  '삼성': '삼성 라이온즈',
  'LG': 'LG 트윈스',
  'NC': 'NC 다이노스',
  '두산': '두산 베어스',
  'SSG': 'SSG 랜더스',
  '롯데': '롯데 자이언츠',
  '키움': '키움 히어로즈',
  'KT': 'KT 위즈',
  '한화': '한화 이글스',
};

function parseConsecutive(str) {
  if (!str) return { consecutiveWins: 0, consecutiveLoses: 0 };
  const winMatch = str.match(/(\d+)연승/);
  const loseMatch = str.match(/(\d+)연패/);
  return {
    consecutiveWins: winMatch ? parseInt(winMatch[1]) : 0,
    consecutiveLoses: loseMatch ? parseInt(loseMatch[1]) : 0,
  };
}

async function crawlKboStats() {
  console.log('[KBO] 크롤링 시작');
  let browser;
  try {
    browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    const page = await browser.newPage();
    await page.goto(KBO_URL, { waitUntil: 'networkidle2', timeout: 30000 });
    await page.waitForSelector('#tblTeamRank', { timeout: 15000 });

    const html = await page.content();
    const $ = cheerio.load(html);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const rows = $('#tblTeamRank tbody tr');
    const teams = await prisma.kboTeam.findMany();
    const teamMap = Object.fromEntries(teams.map((t) => [t.name, t.id]));

    for (const row of rows.toArray()) {
      const cells = $(row).find('td');
      const shortName = $(cells[1]).text().trim();
      const fullName = TEAM_NAME_MAP[shortName] || shortName;
      const teamId = teamMap[fullName];
      if (!teamId) continue;

      const gamesPlayed = parseInt($(cells[2]).text().trim()) || 0;
      const wins = parseInt($(cells[3]).text().trim()) || 0;
      const losses = parseInt($(cells[4]).text().trim()) || 0;
      const draws = parseInt($(cells[5]).text().trim()) || 0;
      const winRateStr = $(cells[6]).text().trim();
      const winRate = parseFloat(winRateStr) || 0;
      const consecutiveStr = $(cells[9]).text().trim();
      const { consecutiveWins, consecutiveLoses } = parseConsecutive(consecutiveStr);

      await prisma.kboTeamStat.upsert({
        where: { teamId_date: { teamId, date: today } },
        update: { gamesPlayed, wins, losses, draws, winRate, consecutiveWins, consecutiveLoses },
        create: { teamId, date: today, gamesPlayed, wins, losses, draws, winRate, consecutiveWins, consecutiveLoses },
      });
    }

    console.log('[KBO] 크롤링 완료');
  } catch (err) {
    console.error('[KBO] 크롤링 실패:', err.message);
  } finally {
    if (browser) await browser.close();
  }
}

module.exports = { crawlKboStats };
