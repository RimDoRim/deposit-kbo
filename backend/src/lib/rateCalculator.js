/**
 * 상품 A (승리 적립형): 기본 2% + 승리 1회당 0.3%, min 1%, max 10%
 * wins: 가입 기간 내 총 승리 수
 */
function calcRateA(wins, product) {
  const base = Number(product.baseRate);
  const perWin = Number(product.ratePerWin);
  const rate = base + wins * perWin;
  return Math.min(Math.max(rate, Number(product.minRate)), Number(product.maxRate));
}

/**
 * 상품 B (승률 연동형): 만기 시점 팀 누적 승률 구간 적용
 * winRate: 소수 (ex. 0.623)
 */
function calcRateB(winRate, product) {
  let rate;
  if (winRate >= 0.6) rate = 10;
  else if (winRate >= 0.5) rate = 6;
  else if (winRate >= 0.4) rate = 3;
  else rate = Number(product.minRate);
  return Math.min(Math.max(rate, Number(product.minRate)), Number(product.maxRate));
}

/**
 * 상품 C (연승 보너스형): 기본 3% + 3연승마다 +1%, 3연패마다 -0.5%
 * stats: kbo_team_stats 배열 (날짜 오름차순), 가입 기간 내 데이터
 */
function calcRateC(stats, product) {
  let streakWinBonus = 0;
  let streakLoseDeduct = 0;

  for (const stat of stats) {
    const cw = stat.consecutiveWins;
    const cl = stat.consecutiveLoses;
    // 3연승 달성 시점: consecutive_wins가 3의 배수가 된 날 (+1%)
    if (cw > 0 && cw % 3 === 0) streakWinBonus += 1;
    // 3연패 발생 시점: consecutive_loses가 3의 배수가 된 날 (-0.5%)
    if (cl > 0 && cl % 3 === 0) streakLoseDeduct += 0.5;
  }

  const base = Number(product.baseRate);
  const rate = base + streakWinBonus - streakLoseDeduct;
  return Math.min(Math.max(rate, Number(product.minRate)), Number(product.maxRate));
}

/**
 * 중도 해지: 1% 고정
 */
function calcEarlyTerminationRate(product) {
  return Number(product.minRate);
}

/**
 * 단리 이자 계산
 * interest = principal × annualRate(%) × (days / 365)
 */
function calcInterest(principal, annualRate, termWeeks) {
  const days = termWeeks * 7;
  return Math.floor(Number(principal) * (annualRate / 100) * (days / 365));
}

module.exports = { calcRateA, calcRateB, calcRateC, calcEarlyTerminationRate, calcInterest };
