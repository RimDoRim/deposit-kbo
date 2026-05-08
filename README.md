# ⚾ KBO 연동 단기 예금 서비스

응원하는 KBO 팀의 경기 성적에 따라 이자율이 달라지는 핀테크 시뮬레이션 서비스입니다.

[![Frontend](https://img.shields.io/badge/Frontend-Vue_3-4FC08D?logo=vue.js)](https://vuejs.org/)
[![Backend](https://img.shields.io/badge/Backend-Node.js-339933?logo=node.js)](https://nodejs.org/)
[![Database](https://img.shields.io/badge/Database-PostgreSQL-4169E1?logo=postgresql)](https://www.postgresql.org/)
[![ORM](https://img.shields.io/badge/ORM-Prisma-2D3748?logo=prisma)](https://www.prisma.io/)

---

## 주요 기능

### 예금 상품 3종
| 상품 | 타입 | 금리 결정 방식 |
|------|------|----------------|
| 승리 적립형 | A | 기본 2% + 승리당 0.3% 누적 (최대 10%) |
| 승률 연동형 | B | 승률 구간별 고정 금리 (1%~10%) |
| 연승 보너스형 | C | 기본 3% + 3연승마다 +1%, 3연패마다 -0.5% (최대 15%) |

### 추후 더미데이터 기반 예금 상품 별 이율 계산을 통해
### 최적의 이율 설정안을 제시할 예정입니다.

### 서비스 흐름
- 회원가입 시 가상머니 **100만원** 자동 지급
- 응원 팀 설정 → 팀별 UI 컬러 테마 자동 적용
- 예금 가입 → 매일 자정 KBO 성적 자동 크롤링
- 만기일 도달 시 자동 정산 (이자 입금)

---

## 기술 스택

**Frontend**
- Vue 3 (Composition API, `<script setup>`)
- Pinia (상태 관리)
- Vue Router 4
- Axios (JWT 자동 갱신 인터셉터)
- Bootstrap 5

**Backend**
- Node.js + Express
- Prisma ORM (PostgreSQL)
- JWT (Access 15분 + Refresh 7일 rotation)
- bcryptjs
- node-cron (매일 00:10 크롤링, 00:30 정산)
- Puppeteer + Cheerio (KBO 성적 크롤링)

---

## 로컬 실행

### 사전 준비
- Node.js 18+
- PostgreSQL (또는 Supabase 프로젝트)

### 백엔드

```bash
cd backend
cp .env.example .env
# .env에 DATABASE_URL, JWT_SECRET 등 입력

npm install
npx prisma migrate dev --name init
node prisma/seed.js
node prisma/dummySeed.js   # 더미 데이터 (선택)
npm run dev
```

### 프론트엔드

```bash
cd frontend
cp .env.example .env
# .env에 VITE_API_URL=http://localhost:3000 입력

npm install
npm run dev
```

테스트 계정: `user01@test.com` ~ `user50@test.com` / 비밀번호: `test1234`

---

## 배포

| 서비스 | 역할 |
|--------|------|
| [Supabase](https://supabase.com) | PostgreSQL DB |
| [Render](https://render.com) | 백엔드 API |
| [Vercel](https://vercel.com) | 프론트엔드 |

### 환경변수 (Render 백엔드)
```
DATABASE_URL          = Supabase Connection URI
JWT_SECRET            = 랜덤 문자열
JWT_REFRESH_SECRET    = 랜덤 문자열
JWT_EXPIRES_IN        = 15m
JWT_REFRESH_EXPIRES_IN = 7d
PORT                  = 10000
```

### 환경변수 (Vercel 프론트엔드)
```
VITE_API_URL = https://your-render-app.onrender.com
```

---

## 프로젝트 구조

```
deposit-kbo/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── seed.js          # 팀 · 상품 초기 데이터
│   │   └── dummySeed.js     # 더미 유저 · 예금 데이터
│   └── src/
│       ├── routes/          # auth, users, accounts, products, subscriptions, kbo
│       ├── middleware/      # JWT 인증
│       ├── cron/            # KBO 크롤러, 만기 정산
│       └── lib/             # Prisma client, 이율 계산기
└── frontend/
    └── src/
        ├── views/           # Home, Login, Register, Dashboard, Products, Subscribe, Profile
        ├── components/      # Navbar, AccountCard, SubscriptionCard, TransactionList
        ├── stores/          # authStore, accountStore, subscriptionStore
        ├── router/
        └── lib/             # axios, teamColors
```
