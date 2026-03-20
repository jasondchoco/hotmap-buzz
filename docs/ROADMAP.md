# HotMap Roadmap

## v0.2 (Current — MVP)
✅ Released. 65개 도시, Google + OSM 데이터, 다크 테마 히트맵.

## v0.3 — Data Quality
- [ ] Foursquare enrichment 전체 도시 (크레딧 리셋 후)
- [ ] OSM enrichment 나머지 59개 도시
- [ ] Buzz Score v3: 이전 주 데이터 비교 → 실제 변화율 기반
- [ ] 상승/하락 화살표 + NEW 뱃지 실데이터 활성화
- [ ] 가격 통화: collect.ts에서 Google currencyCode 직접 보존

## v0.4 — SNS Integration
- [ ] TikTok 해시태그 트렌드 수집 파이프라인
- [ ] Instagram 해시태그 수집
- [ ] Multi-signal correlation (동시 급등 감지)
- [ ] SNS 콘텐츠 임베드/미리보기
- [ ] Buzz Anomaly Detection (Welford's algorithm)

## v0.5 — AI & Engagement
- [ ] Groq LLM AI Hot Brief (현재 템플릿 → LLM 생성)
- [ ] Buzz Alert 푸시 알림
- [ ] SNS 공유 카드 자동 생성 ("이번 주 서울 Top 5")
- [ ] 유저 제보 시스템

## v0.6 — Mobile & Growth
- [ ] PWA (오프라인 캐시, 설치 프롬프트)
- [ ] 모바일 전용 UX (스와이프, 하단 시트 제스처)
- [ ] 도시 확장 (100+ 도시)
- [ ] 사용자 계정 + 즐겨찾기 도시

## v1.0 — Monetization
- [ ] Promoted Signal (광고)
- [ ] 프리미엄 기능 (상세 분석, 히스토리)
- [ ] 예약 연동 (OpenTable 등)
- [ ] B2B API (레스토랑 대시보드)

---

## 기술 부채 (수시 처리)
- [ ] MapLibre GL 번들 분리 (dynamic import)
- [ ] 이미지 최적화 (레스토랑 사진 Phase 2)
- [ ] E2E 테스트 자동화 (Playwright CI)
- [ ] 크론잡 자동화 (Vercel Cron 또는 GitHub Actions)
