# HotMap — Food Signal Monitor

> 오늘 뜨는 맛집을 Daily Buzz 히트맵으로. 65개 글로벌 도시.

![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![MapLibre](https://img.shields.io/badge/MapLibre_GL-396CB2?style=flat)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat&logo=vercel&logoColor=white)

## Screenshots

### World View — 65 cities ranked by Buzz Score
![World View](docs/screenshots/01-world-view.png)

### City View — Seoul restaurants with category filters
![Seoul View](docs/screenshots/02-seoul-view.png)

### Detail Card — Restaurant info with cross-platform ratings
![Detail Card](docs/screenshots/03-detail-card.png)

## What is HotMap?

기존 맛집 서비스(구글맵, 망고플레이트)는 **누적 평점** 기반. HotMap은 **실시간 인기도(Buzz Score)**로 "지금 뜨는 맛집"을 보여줍니다.

- Google Places + Foursquare + OpenStreetMap 데이터 통합
- 도시별 percentile 정규화로 공정한 글로벌 비교
- 다크 테마 히트맵 + 펄스 애니메이션
- 한국어/영어 지원 (언어별 다른 순위 — 피처)

## Cities (65)

Korea, Japan, Southeast Asia, East Asia, South Asia, Middle East, Europe, Americas, Oceania, Africa

## Tech Stack

- **Frontend**: TypeScript + Vite + MapLibre GL JS
- **Data**: Google Places API + Foursquare + Overpass (OSM)
- **Hosting**: Vercel (정적)
- **Cost**: ~$50/월 (무료 크레딧 내)

## Development

```bash
npm install
npm run dev          # localhost:5173
npm run build        # dist/
```

## Data Collection

```bash
npx tsx scripts/collect.ts              # Google (없는 도시만)
npx tsx scripts/enrich-overpass.ts      # OSM 보강
npx tsx scripts/enrich-foursquare.ts    # Foursquare 보강
npx tsx scripts/recalculate-buzz.ts     # Buzz Score 재계산
```

## License

MIT
