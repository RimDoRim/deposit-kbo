const express = require('express');
const prisma = require('../lib/prisma');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// GET /api/kbo/teams (public)
router.get('/teams', async (req, res, next) => {
  try {
    const teams = await prisma.kboTeam.findMany({ orderBy: { id: 'asc' } });
    res.json(teams);
  } catch (err) {
    next(err);
  }
});

// GET /api/kbo/teams/:teamId/stats
router.get('/teams/:teamId/stats', authenticate, async (req, res, next) => {
  try {
    const teamId = Number(req.params.teamId);
    const team = await prisma.kboTeam.findUnique({ where: { id: teamId } });
    if (!team) return res.status(404).json({ message: '팀을 찾을 수 없습니다.' });

    const latestStat = await prisma.kboTeamStat.findFirst({
      where: { teamId },
      orderBy: { date: 'desc' },
    });

    res.json({ team, stats: latestStat });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
