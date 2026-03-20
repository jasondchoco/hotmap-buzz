# HotMap Task Board
Updated: 2026-03-20 (최종)

---

## ✅ Completed

### v0.1 기반
- [x] Vite + TypeScript + MapLibre GL 프로젝트 세팅
- [x] 프로토타입 HTML → Vite 포팅
- [x] Google Places API 크롤링 (65개 도시 × 2언어)
- [x] place_id 캐시 (65개 .cache.json)
- [x] Overpass/Foursquare enrichment 스크립트 작성
- [x] Yelp 제거 (프로덕션 무료 아님)

### v0.2 UI/UX
- [x] World 뷰 (서울 중심, 65개 도시, 아메리카 복제 마커)
- [x] 도시별 Buzz 색상 분리 (40-95 리스케일)
- [x] 리전별 optgroup 드롭다운 (65개 도시)
- [x] Detail Card 토글 (리뷰, 평점 비교, 상세정보, 시그널)
- [x] 마커 호버 툴팁 + 줌인 (zoom 18 + responsive padding)
- [x] 사이드바 리디자인 (랭킹, 카테고리 태그, 💰 가격, ⭐ 평점, 소스 뱃지, 한 줄 설명)
- [x] 카테고리 필터 ALL 버튼 + 비활성 opacity
- [x] 상승/하락 화살표 + NEW 뱃지
- [x] i18n (ko/en) 전체 적용
- [x] 모바일 뷰 (Playwright 검증 완료)
- [x] 빈 상태 + 네트워크 에러 처리
- [x] Stats bar 상단 이동
- [x] 피드백 위젯 (Tally popup, formId: pbVN08)
- [x] 식당 이름 정리 (cleanName, 150개)
- [x] AI Hot Brief 재생성 (130개 파일)
- [x] Buzz Score v2 (percentile 정규화 + 글로벌 bias 보정)
- [x] 가격 통화 표시 (65개 도시별 통화 기호 + 천단위 구분기호 + priceLevel)
- [x] Google Maps / 웹사이트 outlink
- [x] 한국어 모드 영어 리뷰 필터링

### 데이터
- [x] 크롤링 스킵 로직 (기존 데이터 스킵, --force)
- [x] OSM enrichment (주요 6도시 완료: 서울/도쿄/방콕/파리/뉴욕)
- [x] OSM 추가 필드 (cuisine, smoking, reservation, payment, nameLocal, WiFi, 야외석, 휠체어)
- [x] FSQ enrichment 스크립트 + Service Key 발급 (크레딧 소진, 다음 달 리셋)
- [x] Buzz Score 재계산 (65도시 ko+en)

### 문서
- [x] CLAUDE.md 최종 업데이트
- [x] docs/memory.md 최종 업데이트
- [x] docs/tasks.md 최종 업데이트
- [x] docs/audit-report-v0.2.md 배포 전 감사 보고서
- [x] prd_brief.md v0.2

### 모바일 (Playwright 검증 — 별도 세션)
- [x] Topbar 오버플로우 수정
- [x] 터치 타겟 44px 통일
- [x] 카테고리 필터 페이드 힌트
- [x] Detail Card 전폭 오버레이
- [x] Hot Brief/Feedback :has() 자동 숨김
- [x] 320~414px 검증 완료

---

## ⏳ 배포 대기

- [ ] GitHub 레포 생성 + Vercel 배포

---

## 📋 Phase 2 (나중)

- [ ] SNS 크롤링 (TikTok/Instagram)
- [ ] Buzz Anomaly Detection (Welford's)
- [ ] Groq LLM AI Brief
- [ ] Buzz Alert 푸시
- [ ] SNS 공유 카드
- [ ] PWA 모바일 최적화
- [ ] OSM 나머지 59개 도시 enrichment
- [ ] FSQ enrichment (크레딧 리셋 후)
- [ ] Tally 피드백 분석 → 개선
- [ ] 네이버/카카오 한국 데이터 연동 (평점 API 없음, 보류)

---

## 비용 예산

| 항목 | 월 비용 |
|------|---------|
| Google Places (65도시 주1회 × 2언어) | ~$50 |
| Foursquare (65도시 × 50개) | $0 (월 10K 내) |
| Overpass | $0 |
| Vercel 호스팅 | $0 |
| **합계** | **~$50 (무료 크레딧 $200 내)** |
