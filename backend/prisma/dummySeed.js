const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

// KBO 팀 인기도 반영 (2026년 3월 갤럽 조사, 남녀 역산 전체 기준)
// KIA 12.5%, 한화 10%, 삼성·롯데 8.5%, LG 5.5%, 두산 3%, NC·SSG ~2%, 키움·KT ~1%
// 50명 비례 배분
const TEAM_DISTRIBUTION = [
  { shortName: 'KIA',  count: 12 },
  { shortName: '한화', count: 9 },
  { shortName: '삼성', count: 8 },
  { shortName: '롯데', count: 8 },
  { shortName: 'LG',   count: 5 },
  { shortName: '두산', count: 3 },
  { shortName: 'NC',   count: 1 },
  { shortName: 'SSG',  count: 1 },
  { shortName: '키움', count: 1 },
  { shortName: 'KT',   count: 1 },
];

// 2026 시즌 팀 성적 (약 40경기 기준)
const KBO_STATS_2026 = [
  { shortName: 'KIA',  games: 42, wins: 28, losses: 14, draws: 0, winRate: 0.667, cw: 2, cl: 0 },
  { shortName: 'LG',   games: 42, wins: 26, losses: 16, draws: 0, winRate: 0.619, cw: 0, cl: 1 },
  { shortName: '삼성', games: 42, wins: 24, losses: 18, draws: 0, winRate: 0.571, cw: 3, cl: 0 },
  { shortName: 'SSG',  games: 42, wins: 22, losses: 20, draws: 0, winRate: 0.524, cw: 0, cl: 2 },
  { shortName: '두산', games: 42, wins: 21, losses: 21, draws: 0, winRate: 0.500, cw: 1, cl: 0 },
  { shortName: 'KT',   games: 42, wins: 20, losses: 22, draws: 0, winRate: 0.476, cw: 0, cl: 1 },
  { shortName: 'NC',   games: 42, wins: 18, losses: 24, draws: 0, winRate: 0.429, cw: 2, cl: 0 },
  { shortName: '롯데', games: 42, wins: 17, losses: 25, draws: 0, winRate: 0.405, cw: 0, cl: 3 },
  { shortName: '키움', games: 42, wins: 15, losses: 27, draws: 0, winRate: 0.357, cw: 0, cl: 4 },
  { shortName: '한화', games: 42, wins: 13, losses: 29, draws: 0, winRate: 0.310, cw: 0, cl: 2 },
];

// 주차별 균등 분배 (각 4건)
const TERM_WEEKS = [4, 8, 12, 28];

function randomAmount(min, max, step = 10000) {
  const range = (max - min) / step;
  return Math.floor(Math.random() * range + 1) * step + min;
}

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(0, 0, 0, 0);
  return d;
}

async function main() {
  console.log('더미 데이터 시딩 시작...');

  // 팀 목록 조회
  const teams = await prisma.kboTeam.findMany();
  const teamMap = Object.fromEntries(teams.map((t) => [t.shortName, t]));
  const products = await prisma.product.findMany();

  // ── 1. KBO 팀 성적 시딩 (오늘 날짜 기준) ──────────────────────────────
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (const stat of KBO_STATS_2026) {
    const team = teamMap[stat.shortName];
    if (!team) continue;
    await prisma.kboTeamStat.upsert({
      where: { teamId_date: { teamId: team.id, date: today } },
      update: {
        gamesPlayed: stat.games,
        wins: stat.wins,
        losses: stat.losses,
        draws: stat.draws,
        winRate: stat.winRate,
        consecutiveWins: stat.cw,
        consecutiveLoses: stat.cl,
      },
      create: {
        teamId: team.id,
        date: today,
        gamesPlayed: stat.games,
        wins: stat.wins,
        losses: stat.losses,
        draws: stat.draws,
        winRate: stat.winRate,
        consecutiveWins: stat.cw,
        consecutiveLoses: stat.cl,
      },
    });
  }
  console.log('KBO 팀 성적 시딩 완료');

  // ── 2. 유저 생성 (팀 인기도 반영) ────────────────────────────────────
  const passwordHash = await bcrypt.hash('test1234', 10);
  const createdUsers = [];
  let userIndex = 1;

  for (const { shortName, count } of TEAM_DISTRIBUTION) {
    const team = teamMap[shortName];
    if (!team) continue;

    for (let i = 0; i < count; i++) {
      const email = `user${String(userIndex).padStart(2, '0')}@test.com`;
      const name = `${shortName}팬 ${i + 1}`;

      const existing = await prisma.user.findUnique({ where: { email } });
      if (existing) {
        createdUsers.push(existing);
        userIndex++;
        continue;
      }

      const user = await prisma.$transaction(async (tx) => {
        const newUser = await tx.user.create({
          data: { email, passwordHash, name, teamId: team.id },
        });

        const balance = randomAmount(500000, 3000000, 100000);
        const account = await tx.account.create({
          data: { userId: newUser.id, balance },
        });

        await tx.transaction.create({
          data: {
            accountId: account.id,
            type: 'INITIAL',
            amount: balance,
            memo: '신규 가입 축하 지급금',
          },
        });

        return newUser;
      });

      createdUsers.push(user);
      userIndex++;
    }
  }
  console.log(`유저 ${createdUsers.length}명 생성 완료`);

  // ── 3. 예금 가입 (주차별 균등 분배) ──────────────────────────────────
  // 총 52건: 4주×13, 8주×13, 12주×13, 28주×13
  const subsPerTerm = 13;
  const subscriptions = [];

  for (let ti = 0; ti < TERM_WEEKS.length; ti++) {
    const termWeeks = TERM_WEEKS[ti];

    for (let i = 0; i < subsPerTerm; i++) {
      const userIdx = (ti * subsPerTerm + i) % createdUsers.length;
      const user = createdUsers[userIdx];
      const product = products[i % products.length];

      const account = await prisma.account.findUnique({ where: { userId: user.id } });
      if (!account) continue;

      const team = await prisma.kboTeam.findFirst({ where: { id: user.teamId ?? 1 } });

      // 가입 시점: 2~6주 전 랜덤
      const startDaysAgo = Math.floor(Math.random() * 28) + 7;
      const startDate = daysAgo(startDaysAgo);
      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + termWeeks * 7);

      const principal = randomAmount(100000, 1000000, 50000);

      // 만기 여부 결정
      const isMatured = endDate <= today;
      const status = isMatured ? 'MATURED' : 'ACTIVE';

      let finalRate = null;
      let settledAt = null;
      if (isMatured) {
        finalRate = [2.5, 3.0, 4.0, 6.0, 8.0][Math.floor(Math.random() * 5)];
        settledAt = endDate;
      }

      const sub = await prisma.subscription.create({
        data: {
          userId: user.id,
          accountId: account.id,
          productId: product.id,
          teamId: team?.id ?? 1,
          principal,
          termWeeks,
          startDate,
          endDate,
          status,
          finalRate,
          settledAt,
        },
      });

      // 만기 시 이자 입금 트랜잭션
      if (isMatured && finalRate) {
        const days = termWeeks * 7;
        const interest = Math.floor(principal * (finalRate / 100) * (days / 365));
        const payout = principal + interest;

        await prisma.account.update({
          where: { id: account.id },
          data: { balance: { increment: payout } },
        });

        await prisma.transaction.create({
          data: {
            accountId: account.id,
            type: 'INTEREST',
            amount: payout,
            memo: `${product.name} 만기 정산 (이율 ${finalRate}%)`,
          },
        });
      } else {
        // ACTIVE인 경우 원금 출금 반영
        await prisma.account.update({
          where: { id: account.id },
          data: { balance: { decrement: principal } },
        });

        await prisma.transaction.create({
          data: {
            accountId: account.id,
            type: 'WITHDRAWAL',
            amount: principal,
            memo: `${product.name} 예금 가입 (${termWeeks}주)`,
          },
        });
      }

      subscriptions.push(sub);
    }
  }

  console.log(`예금 가입 ${subscriptions.length}건 생성 완료`);
  console.log('\n✅ 더미 데이터 시딩 완료!');
  console.log('테스트 계정: user01@test.com ~ user50@test.com / 비밀번호: test1234');
  console.log('팀 분포: KIA×12, 한화×9, 삼성×8, 롯데×8, LG×5, 두산×3, NC×1, SSG×1, 키움×1, KT×1');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
