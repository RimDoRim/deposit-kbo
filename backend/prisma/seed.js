const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const KBO_TEAMS = [
  { name: 'KIA 타이거즈', shortName: 'KIA' },
  { name: '삼성 라이온즈', shortName: '삼성' },
  { name: 'LG 트윈스', shortName: 'LG' },
  { name: 'NC 다이노스', shortName: 'NC' },
  { name: '두산 베어스', shortName: '두산' },
  { name: 'SSG 랜더스', shortName: 'SSG' },
  { name: '롯데 자이언츠', shortName: '롯데' },
  { name: '키움 히어로즈', shortName: '키움' },
  { name: 'KT 위즈', shortName: 'KT' },
  { name: '한화 이글스', shortName: '한화' },
];

const PRODUCTS = [
  {
    name: '승리 적립형',
    type: 'A',
    baseRate: 2.0,
    ratePerWin: 0.3,
    maxRate: 10.0,
    minRate: 1.0,
  },
  {
    name: '승률 연동형',
    type: 'B',
    baseRate: 0.0,
    ratePerWin: null,
    maxRate: 10.0,
    minRate: 1.0,
  },
  {
    name: '연승 보너스형',
    type: 'C',
    baseRate: 3.0,
    ratePerWin: null,
    maxRate: 15.0,
    minRate: 1.0,
  },
];

async function main() {
  console.log('Seeding KBO teams...');
  for (const team of KBO_TEAMS) {
    await prisma.kboTeam.upsert({
      where: { name: team.name },
      update: {},
      create: team,
    });
  }

  console.log('Seeding products...');
  for (const product of PRODUCTS) {
    await prisma.product.upsert({
      where: { id: PRODUCTS.indexOf(product) + 1 },
      update: {},
      create: product,
    });
  }

  console.log('Seeding complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
