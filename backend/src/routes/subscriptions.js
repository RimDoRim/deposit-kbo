const express = require('express');
const prisma = require('../lib/prisma');
const { authenticate } = require('../middleware/auth');
const {
  calcRateA,
  calcRateB,
  calcRateC,
  calcEarlyTerminationRate,
  calcInterest,
} = require('../lib/rateCalculator');

const router = express.Router();

const VALID_TERMS = [4, 8, 12, 28];

async function getCurrentRate(subscription, product) {
  const { teamId, startDate, productId } = subscription;

  if (product.type === 'A') {
    const startStat = await prisma.kboTeamStat.findFirst({
      where: { teamId, date: { lte: startDate } },
      orderBy: { date: 'desc' },
    });
    const latestStat = await prisma.kboTeamStat.findFirst({
      where: { teamId },
      orderBy: { date: 'desc' },
    });
    if (!startStat || !latestStat) return Number(product.baseRate);
    const wins = latestStat.wins - startStat.wins;
    return calcRateA(Math.max(wins, 0), product);
  }

  if (product.type === 'B') {
    const latestStat = await prisma.kboTeamStat.findFirst({
      where: { teamId },
      orderBy: { date: 'desc' },
    });
    if (!latestStat) return Number(product.minRate);
    return calcRateB(Number(latestStat.winRate), product);
  }

  if (product.type === 'C') {
    const stats = await prisma.kboTeamStat.findMany({
      where: { teamId, date: { gte: startDate } },
      orderBy: { date: 'asc' },
    });
    return calcRateC(stats, product);
  }

  return Number(product.baseRate);
}

// POST /api/subscriptions  — 예금 가입
router.post('/', authenticate, async (req, res, next) => {
  try {
    const { productId, teamId, principal, termWeeks } = req.body;

    if (!productId || !teamId || !principal || !termWeeks) {
      return res.status(400).json({ message: '상품, 팀, 원금, 기간은 필수입니다.' });
    }
    if (!VALID_TERMS.includes(Number(termWeeks))) {
      return res.status(400).json({ message: '기간은 4, 8, 12, 28주 중 하나여야 합니다.' });
    }
    if (Number(principal) <= 0) {
      return res.status(400).json({ message: '원금은 0보다 커야 합니다.' });
    }

    const [product, team, account] = await Promise.all([
      prisma.product.findUnique({ where: { id: Number(productId) } }),
      prisma.kboTeam.findUnique({ where: { id: Number(teamId) } }),
      prisma.account.findUnique({ where: { userId: req.userId } }),
    ]);

    if (!product) return res.status(404).json({ message: '상품을 찾을 수 없습니다.' });
    if (!team) return res.status(404).json({ message: '팀을 찾을 수 없습니다.' });
    if (!account) return res.status(404).json({ message: '계좌를 찾을 수 없습니다.' });
    if (Number(account.balance) < Number(principal)) {
      return res.status(400).json({ message: '잔액이 부족합니다.' });
    }

    const startDate = new Date();
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + Number(termWeeks) * 7);

    const subscription = await prisma.$transaction(async (tx) => {
      await tx.account.update({
        where: { id: account.id },
        data: { balance: { decrement: Number(principal) } },
      });

      await tx.transaction.create({
        data: {
          accountId: account.id,
          type: 'WITHDRAWAL',
          amount: Number(principal),
          memo: `${product.name} 예금 가입`,
        },
      });

      return tx.subscription.create({
        data: {
          userId: req.userId,
          accountId: account.id,
          productId: Number(productId),
          teamId: Number(teamId),
          principal: Number(principal),
          termWeeks: Number(termWeeks),
          startDate,
          endDate,
        },
        include: { product: true, team: true },
      });
    });

    res.status(201).json(subscription);
  } catch (err) {
    next(err);
  }
});

// GET /api/subscriptions/me  — 내 가입 내역
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const subscriptions = await prisma.subscription.findMany({
      where: { userId: req.userId },
      include: { product: true, team: true },
      orderBy: { startDate: 'desc' },
    });

    const result = await Promise.all(
      subscriptions.map(async (sub) => {
        const currentRate =
          sub.status === 'ACTIVE'
            ? await getCurrentRate(sub, sub.product)
            : Number(sub.finalRate) ?? null;
        return { ...sub, currentRate };
      }),
    );

    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET /api/subscriptions/:id  — 가입 상세
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const subscription = await prisma.subscription.findUnique({
      where: { id: req.params.id },
      include: { product: true, team: true },
    });

    if (!subscription) return res.status(404).json({ message: '가입 내역을 찾을 수 없습니다.' });
    if (subscription.userId !== req.userId) return res.status(403).json({ message: '권한이 없습니다.' });

    const currentRate =
      subscription.status === 'ACTIVE'
        ? await getCurrentRate(subscription, subscription.product)
        : Number(subscription.finalRate) ?? null;

    const estimatedInterest = currentRate !== null
      ? calcInterest(subscription.principal, currentRate, subscription.termWeeks)
      : null;

    res.json({ ...subscription, currentRate, estimatedInterest });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/subscriptions/:id  — 중도 해지
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    const subscription = await prisma.subscription.findUnique({
      where: { id: req.params.id },
      include: { product: true },
    });

    if (!subscription) return res.status(404).json({ message: '가입 내역을 찾을 수 없습니다.' });
    if (subscription.userId !== req.userId) return res.status(403).json({ message: '권한이 없습니다.' });
    if (subscription.status !== 'ACTIVE') {
      return res.status(400).json({ message: '이미 종료된 예금입니다.' });
    }

    const earlyRate = calcEarlyTerminationRate(subscription.product);
    const interest = calcInterest(subscription.principal, earlyRate, subscription.termWeeks);
    const payout = Number(subscription.principal) + interest;

    await prisma.$transaction(async (tx) => {
      await tx.subscription.update({
        where: { id: subscription.id },
        data: { status: 'CANCELLED', finalRate: earlyRate, settledAt: new Date() },
      });

      await tx.account.update({
        where: { id: subscription.accountId },
        data: { balance: { increment: payout } },
      });

      await tx.transaction.create({
        data: {
          accountId: subscription.accountId,
          type: 'DEPOSIT',
          amount: payout,
          memo: `${subscription.product.name} 중도 해지 (이율 ${earlyRate}%)`,
        },
      });
    });

    res.json({ message: '중도 해지 완료', payout, rate: earlyRate });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
