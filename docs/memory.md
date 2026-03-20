# HotMap — Memory (변경 이력 + 의사결정 기록)

> 세션 간 컨텍스트 전달을 위한 프로젝트 메모리.
> 새 세션 시작 시 이 파일을 읽으면 현재 상태를 파악할 수 있다.
> 마지막 업데이트: 2026-03-20

---

## 핵심 의사결정

| 결정 | 이유 |
|------|------|
| "Daily Buzz" (24시간 갱신, LIVE 아님) | 정적 JSON 서빙, 비용 $0 |
| 65개 도시 (글로벌) | 무료 크레딧 내, 도시 수 = 파일 수 |
| 주 1회 전체 크롤링 | $200 무료 크레딧 최적 배분 |
| place_id 캐시 + 델타 크롤링 | Nearby→Place Details, 6배 효율 |
| 데이터 소스: Google + Foursquare + OSM | Yelp 제거 (프로덕션 무료 아님). FSQ 월 10K 무료, OSM 완전 무료 |
| ko/en 별도 크롤링 → 별도 순위 | 언어별 인기도가 다름 (한국인 vs 외국인). 이건 피처 |
| Buzz Score v2 (percentile 정규화) | 도시별 rating bias 보정 (서울 +0.41 → 상쇄) |
| CARTO Dark + MapLibre GL | 무료, 토큰 불필요 |
| Tally 피드백 (tally.so) | 무료 무제한, 45+ 언어, 팝업 임베드 |
| 네이버/카카오 미사용 | 평점/리뷰 API 없음, 한국 전용 |

---

## 데이터 소스

| 소스 | 상태 | 비용 | 키 위치 |
|------|------|------|---------|
| Google Places | ✅ 운영 | $200/월 무료 크레딧 | `.env.local` → `GOOGLE_PLACES_API_KEY` |
| Foursquare | ✅ 키 발급, 엔드포인트 마이그레이션 완료 | 월 10K 무료 | `.env.local` → `FSQ_SERVICE_KEY` |
| Overpass (OSM) | ✅ 테스트 완료 (서울 78%, 도쿄 94%) | 완전 무료 | 키 불필요 |
| ~~Yelp~~ | ❌ 제거됨 | trial만 (일 300콜) | - |

**FSQ API 주의**: 2026년 마이그레이션 완료. 새 엔드포인트 `places-api.foursquare.com`, 인증 `Bearer SERVICE_KEY`, 헤더 `X-Places-Api-Version: 2025-06-17`

---

## 데이터 파이프라인

```
1. collect.ts         → Google Places 수집 + cleanName + dedup → JSON
2. enrich-overpass.ts → OSM 메타데이터 보강 (cuisine, WiFi, 야외석 등)
3. enrich-foursquare.ts → FSQ rating/popularity 보강
4. recalculate-buzz.ts → 전 소스 합산 Buzz Score v2 재계산
5. fix-names.ts       → 다국어 이름 정리 (1회성)
6. regenerate-briefs.ts → AI Hot Brief 재생성 (이름 변경 후)
```

스킵 로직: 기존 데이터 있으면 스킵 (`collect.ts --force`로 강제)

---

## 완료된 작업 (v0.2)

### 기반
- Vite + TypeScript + MapLibre GL 프로젝트
- 65개 도시 × 2언어 크롤링 (130 JSON + 65 캐시)
- Buzz Score v2 (percentile + 글로벌 bias 보정)
- 식당 이름 정리 (cleanName, 150개)
- AI Hot Brief 재생성

### UI/UX
- World 뷰 (서울 중심, 65개 도시 마커 + 아메리카 복제 마커)
- 도시별 Buzz 색상 분리 (40-95 리스케일)
- 리전별 optgroup 드롭다운
- Detail Card 토글 (리뷰, 평점 비교, 상세정보, 시그널)
- 마커 호버 툴팁 + 줌인 (zoom 18 + padding)
- 사이드바 (랭킹 + 카테고리 태그 + 💰 가격 + ⭐ 평점 + 소스 뱃지 + 한 줄 설명)
- 카테고리 필터 ALL 버튼
- 상승/하락 화살표 + NEW 뱃지
- i18n (ko/en) 전체
- 모바일 뷰 (하단 시트, 가로 스크롤 필터)
- Google Maps / 웹사이트 outlink
- 빈 상태 + 네트워크 에러 처리
- Stats bar 상단 이동
- 피드백 위젯 (Tally 팝업, formId: pbVN08)
- OSM 추가 필드 (smoking, reservation, payment, nameLocal)
- FSQ 미연동 시 "미연동" 표시
- 한국어 모드 영어 리뷰 필터링

---

## 미완료

| 작업 | 상태 | 비고 |
|------|------|------|
| FSQ enrichment 전체 실행 | 에이전트 실행 중 | API rate limit 주의 |
| OSM enrichment 전체 실행 | 에이전트 실행 중 | 65도시 × 3초 = 약 3시간 |
| Buzz Score 재계산 | enrichment 후 | `npx tsx scripts/recalculate-buzz.ts` |
| 가격 통화 표시 | 다음 재크롤링 | collect.ts에 currencyCode 보존 로직 추가 필요 |
| 모바일 UI Playwright 테스트 | 별도 세션 | styles.css @media만 수정 |
| 문서 최종 업데이트 | 진행 중 | |
| GitHub + Vercel 배포 | 나중 | |

---

## 비용 현황 (2026-03-20)

| 항목 | 사용량 | 잔여 |
|------|--------|------|
| Google Places | ~$20 | ~$180/월 |
| Foursquare | 테스트 수회 | 월 10K 무료 |
| Overpass | 무료 | ∞ |
| Vercel | $0 | Hobby 무료 |
