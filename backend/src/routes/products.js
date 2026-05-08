const express = require('express');
const prisma = require('../lib/prisma');
const { authenticate } = require('../middleware/auth');
const { calcRateA, calcRateB, calcRateC } = require('../lib/rateCalculator');

const router = express.Router();

// GET /api/products
router.get('/', authenticate, async (req, res, next) => {
  try {
    const products = await prisma.product.findMany();
    res.json(products);
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:id  — 상품 상세 + 유저 팀 기준 현재 예상 이율
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: Number(req.params.id) },
    });
    if (!product) return res.status(404).json({ message: '상품을 찾을 수 없습니다.' });

    const user = await prisma.user.findUnique({ where: { id: req.userId } });
    let estimatedRate = null;

    if (user.teamId) {
      const latestStat = await prisma.kboTeamStat.findFirst({
        where: { teamId: user.teamId },
        orderBy: { date: 'desc' },
      });

      if (latestStat) {
        if (product.type === 'A') {
          estimatedRate = calcRateA(latestStat.wins, product);
        } else if (product.type === 'B') {
          estimatedRate = calcRateB(Number(latestStat.winRate), product);
        } else if (product.type === 'C') {
          const stats = await prisma.kboTeamStat.findMany({
            where: { teamId: user.teamId },
            orderBy: { date: 'asc' },
          });
          estimatedRate = calcRateC(stats, product);
        }
      }
    }

    res.json({ ...product, estimatedRate });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
