const prisma = require('../lib/prisma');
const {
  calcRateA,
  calcRateB,
  calcRateC,
  calcInterest,
} = require('../lib/rateCalculator');

async function getFinalRate(subscription, product) {
  const { teamId, startDate, endDate } = subscription;

  if (product.type === 'A') {
    const startStat = await prisma.kboTeamStat.findFirst({
      where: { teamId, date: { lte: startDate } },
      orderBy: { date: 'desc' },
    });
    const endStat = await prisma.kboTeamStat.findFirst({
      where: { teamId, date: { lte: endDate } },
      orderBy: { date: 'desc' },
    });
    const wins = endStat && startStat ? Math.max(endStat.wins - startStat.wins, 0) : 0;
    return calcRateA(wins, product);
  }

  if (product.type === 'B') {
    const endStat = await prisma.kboTeamStat.findFirst({
      where: { teamId, date: { lte: endDate } },
      orderBy: { date: 'desc' },
    });
    if (!endStat) return Number(product.minRate);
    return calcRateB(Number(endStat.winRate), product);
  }

  if (product.type === 'C') {
    const stats = await prisma.kboTeamStat.findMany({
      where: { teamId, date: { gte: startDate, lte: endDate } },
      orderBy: { date: 'asc' },
    });
    return calcRateC(stats, product);
  }

  return Number(product.baseRate);
}

async function settleMaturedSubscriptions() {
  console.log('[Settlement] 만기 정산 시작');
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const matured = await prisma.subscription.findMany({
    where: { status: 'ACTIVE', endDate: { lte: today } },
    include: { product: true },
  });

  for (const sub of matured) {
    try {
      const rate = await getFinalRate(sub, sub.product);
      const interest = calcInterest(sub.principal, rate, sub.termWeeks);
      const payout = Number(sub.principal) + interest;

      await prisma.$transaction(async (tx) => {
        await tx.subscription.update({
          where: { id: sub.id },
          data: { status: 'MATURED', finalRate: rate, settledAt: new Date() },
        });

        await tx.account.update({
          where: { id: sub.accountId },
          data: { balance: { increment: payout } },
        });

        await tx.transaction.create({
          data: {
            accountId: sub.accountId,
            type: 'INTEREST',
            amount: payout,
            memo: `${sub.product.name} 만기 정산 (이율 ${rate}%, 이자 ${interest.toLocaleString()}원)`,
          },
        });
      });

      console.log(`[Settlement] ${sub.id} 정산 완료 (rate: ${rate}%, payout: ${payout})`);
    } catch (err) {
      console.error(`[Settlement] ${sub.id} 정산 실패:`, err.message);
    }
  }

  console.log(`[Settlement] 완료 (${matured.length}건)`);
}

module.exports = { settleMaturedSubscriptions };
