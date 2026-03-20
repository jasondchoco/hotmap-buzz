# HotMap — CLAUDE.md

## Key Documents (새 세션 시작 시 반드시 읽기)
- **docs/memory.md** — 프로젝트 메모리 (의사결정 이력, 세션 간 컨텍스트)
- **docs/tasks.md** — 태스크 보드
- **docs/audit-report-v0.2.md** — 배포 전 감사 보고서
- **prd_brief.md** — PRD v0.2

## Project
"Daily Buzz" 맛집 히트맵 — Google + Foursquare + OSM 데이터 기반으로 "오늘 뜨는 맛집"을 지도 위에 시각화.
World Monitor(worldmonitor.app) 아키텍처를 F&B 도메인에 적용. 65개 글로벌 도시.

## Target
- 여행/맛집/트렌드 좋아하는 20-40대
- 자기 도시에서 "지금 핫한 곳" 탐색 + 여행지 사전조사
- 언어: 한국어 기본, 영어 지원 (언어별 다른 순위 — 피처)

## Tech Stack
- **Frontend**: TypeScript + Vite + MapLibre GL JS
- **Deployment**: Vercel (정적 사이트)
- **Data Sources**: Google Places API + Foursquare + Overpass(OSM)
- **Map Tiles**: CARTO Dark Matter (무료)
- **Feedback**: Tally (tally.so, formId: pbVN08)
- **Style**: 다크 테마 (Outfit + JetBrains Mono)

## Data Pipeline
```
1. collect.ts           → Google Places 수집 + cleanName + dedup
2. enrich-overpass.ts   → OSM 보강 (cuisine, WiFi, 야외석, 결제 등)
3. enrich-foursquare.ts → FSQ rating/popularity 보강
4. recalculate-buzz.ts  → Buzz Score v2 재계산 (3소스 합산)
5. fix-names.ts         → 다국어 이름 정리 (1회성)
6. fix-prices.ts        → 도시별 통화 기호 + 천단위 구분기호 (1회성)
7. regenerate-briefs.ts → AI Hot Brief 재생성 (이름 변경 후)
```
스킵 로직: 기존 데이터 있으면 스킵 (`collect.ts --force`로 강제)

## Buzz Score v2
- CityNormalized(70%): 도시 내 percentile (rating 40% + review 60%)
- GlobalAdjustment(30%): 글로벌 리뷰 percentile + rating bias 보정
- MultiSourceBonus: FSQ +2, OSM(2필드+) +1
- 범위: 30-100

| 등급 | 점수 | 색상 |
|------|------|------|
| Critical | 90+ | 빨강 |
| High | 75-89 | 주황 |
| Medium | 60-74 | 노랑 |
| Low | 60 미만 | 초록 |

## Commands
- `npm run dev` — 개발 서버
- `npm run build` — 프로덕션 빌드
- `npm run preview` — 빌드 미리보기
- `npx tsx scripts/collect.ts` — Google 수집 (없는 도시만, `--force` 전체, `--lang=ko`)
- `npx tsx scripts/enrich-overpass.ts` — OSM 보강 (기존 데이터 스킵)
- `npx tsx scripts/enrich-foursquare.ts` — FSQ 보강 (기존 데이터 스킵)
- `npx tsx scripts/recalculate-buzz.ts` — Buzz 재계산 (`--dry-run` 미리보기)
- `npx tsx scripts/fix-names.ts` — 이름 정리
- `npx tsx scripts/fix-prices.ts` — 가격 통화 수정

## Project Structure
```
hotmap/
├── src/
│   ├── main.ts         # 앱 전체 로직 (~800 lines)
│   ├── cities.ts       # 65개 도시 메타데이터 + 리전
│   ├── i18n.ts         # ko/en 번역
│   ├── types.ts        # TypeScript 인터페이스
│   ├── scoring.ts      # getBuzzClass, getBuzzColor
│   ├── styles.css      # 전체 스타일 + 반응형
│   └── vite-env.d.ts
├── scripts/
│   ├── collect.ts          # Google Places 수집
│   ├── cities-config.ts    # 65개 도시 검색 포인트
│   ├── enrich-foursquare.ts
│   ├── enrich-overpass.ts
│   ├── recalculate-buzz.ts # Buzz Score v2
│   ├── fix-names.ts
│   ├── fix-prices.ts
│   └── regenerate-briefs.ts
├── public/data/
│   ├── ko/ (65 JSON)
│   └── en/ (65 JSON)
├── cache/ (67 .cache.json, git ignored)
├── docs/
│   ├── memory.md
│   ├── tasks.md
│   ├── audit-report-v0.2.md
│   └── ref/HotMap_Prototype.html
├── index.html
├── prd_brief.md
├── CLAUDE.md
└── .env.local          # API keys (git ignored)
```

## API Keys (.env.local)
```
GOOGLE_PLACES_API_KEY=...
FSQ_SERVICE_KEY=...     # Foursquare (새 엔드포인트: places-api.foursquare.com, Bearer auth)
```

## Architecture
- 데이터: 주 1회 크론잡 → Google + FSQ + OSM → Buzz Score → JSON
- 서빙: Vercel 정적 → `/data/{ko|en}/{city}.json` fetch
- 런타임 API 호출 없음 → 유저 수 무관 비용 $0
- 월 비용: ~$50 (무료 크레딧 $200 내)

## Gotchas
- MapLibre GL: Mapbox 오픈소스 포크, 토큰 불필요
- ko/en 별도 크롤링 → 별도 순위 (언어별 인기도가 다름 — 피처)
- World 뷰: 아메리카 도시는 lng+360으로 복제 마커
- FSQ: 마이그레이션 완료. `places-api.foursquare.com` + `Bearer SERVICE_KEY` + `X-Places-Api-Version: 2025-06-17`
- 가격: `price`=통화기호, `priceLevel`=1~4(💰 갯수), `priceRange`=`₩20,000~₩80,000`
- summary 34%만 존재 → reviewHighlights 첫 줄로 폴백 (100% 커버)
- Tally 피드백: formId `pbVN08`, hidden fields로 city/lang/page 전달
