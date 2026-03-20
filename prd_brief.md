HOTMAP
Food Signal Monitor
Product Requirements Document v0.2
Author: Jason Seo
Date: 2026.03.20
Status: MVP Development
Reference: world-monitor.com (architecture model)

1. Product Overview

1.1 Problem Statement
맛집/트렌드를 좋아하는 20-40대는 "지금 이 순간 어디가 뜨는지"를 알고 싶지만, 기존 서비스(구글맵, 망고플레이트, 트립어드바이저)는 누적 평점 기반이라 실시간 트렌드를 반영하지 못한다.

1.2 Solution
HotMap은 다중 SNS/리뷰 플랫폼의 시그널을 수집하여, 지도 위 히트맵으로 "오늘 뜨는 맛집"을 시각화하는 Food Signal Monitor이다. World Monitor(worldmonitor.app)의 아키텍처를 F&B 도메인에 적용.

1.3 One-Liner
"오늘 뜨는 맛집을 Daily Buzz 히트맵으로 보여주고, 지도 위에서 바로 탐색할 수 있는 서비스"

1.4 Positioning
- "Daily Buzz" — 실시간(LIVE)이 아닌 24시간 갱신 기반
- 데이터가 쌓일수록 7D / 1M / 1Y 트렌드 분석 가능

2. Target User & Persona

2.1 Primary Target
여행/맛집/트렌드 좋아하는 20-40대
- 자기 도시에서 "오늘 핫한 곳" 탐색
- 여행지 사전조사

2.2 Core Persona
서울 사는 32세, 퇴근 후 "오늘 어디가 뜨지?" 궁금한 사람
방콕 여행 예정인 28세, "현지인이 진짜 가는 곳" 알고 싶은 사람

3. Core Features

3.1 Signal-based Heat Map
- 다크 테마 지도 (CARTO Dark + MapLibre GL) 위에 Buzz Score 기반 마커
- Buzz Score: 0-100 스케일
  - 90+ Critical (빨강) / 75+ High (주황) / 60+ Medium (노랑) / 60 미만 Low (초록)
- 마커 펄스 애니메이션 (Buzz 높을수록 강화)
- 마커 호버 시 툴팁 (이름, 평점, 카테고리, 영업 상태)
- 카테고리 필터 토글
- 시간 필터: 24H / 7D / 1M / 1Y (데이터 축적에 따라 활성화)
- 도시 선택 드롭다운 (아시아 16개 도시)

3.2 Signal Chain (좌측 패널)
- 시간순 시그널 피드
- 소스별 컬러 태그 (Google/TikTok/Insta/User)
- 클릭 시 지도 줌인 (zoom 18) + Detail Card 열림

3.3 Detail Card (우측 팝업) — v0.2 리디자인
상단 (항상 표시):
- Buzz Score (대형 숫자 + 색상)
- 평점 + 리뷰 수 + 가격 범위
- 영업 상태 (영업중/마감 + 마감 시간)
- 한 줄 요약 (editorialSummary / generativeSummary)
- Google Maps 링크 + 웹사이트 링크

토글 섹션 (접힘 기본):
- 리뷰 하이라이트: 구글 리뷰 상위 3개
- 상세 정보: 영업시간, 전화번호, 이용형태 (매장/테이크아웃/배달)
- 시그널: Buzz Score 기반 시그널 목록

3.4 AI Hot Brief
- 도시별 핫플 상황 자연어 요약 (하단 패널)
- 8초마다 로테이션
- Phase 2에서 Groq LLM 연동 (현재 템플릿 기반)

3.5 Buzz Score Algorithm
MVP (Day 1): 평점(40%) + 리뷰 수 로그스케일(40%) + 변동(20%)
Day 2+: 이전 데이터 대비 리뷰 변화율 기반으로 전환
Phase 2: SNS 시그널 추가 시 가중치 재조정

4. Technical Architecture

4.1 Tech Stack
- Frontend: TypeScript + Vite + MapLibre GL JS
- Deployment: Vercel (정적 호스팅)
- Data: Google Places API (New) → 매일 1회 크론잡 → 정적 JSON
- AI: Groq (Llama 3.1) — Phase 2
- Map Tiles: CARTO Dark Matter (무료)

4.2 Google Places API Fields
Pro tier ($32/1K):
- displayName, location, formattedAddress, types, primaryType, id, photos, googleMapsUri

Enterprise tier ($35/1K):
- rating, userRatingCount, priceLevel, priceRange
- websiteUri, internationalPhoneNumber
- regularOpeningHours, currentOpeningHours

Atmosphere tier ($40/1K):
- editorialSummary, reviews, reviewSummary, generativeSummary
- dineIn, takeout, delivery, reservable
- outdoorSeating, liveMusic, servesBeer/Wine/Cocktails/Coffee

4.3 Data Pipeline
- 수집: 매일 1회 크론잡 → Google Places API 72회 호출
- 저장: public/data/{city}.json (정적 JSON)
- 서빙: Vercel 정적 호스팅 (런타임 API 호출 없음)
- 비용: ~$2.88/일 → 무료 크레딧($200/월) 내

4.4 City Coverage
아시아 16개 도시: 서울, 제주, 부산, 도쿄, 오사카, 교토, 방콕, 타이페이, 홍콩, 싱가포르, 하노이, 호치민, 쿠알라룸푸르, 마닐라, 발리, 상하이
도시당 50개 레스토랑 (Buzz Score 상위)

5. MVP Scope & Phasing

5.1 MVP (Phase 1)
- 16개 아시아 도시, 도시당 50개 레스토랑
- Google Places API 기반 Buzz Score
- 다크 테마 지도 + 펄스 마커 + 호버 툴팁
- Signal Chain 피드 (좌측)
- Detail Card 토글 방식 (우측) — 리뷰, 상세정보, 시그널
- AI Hot Brief (템플릿 기반)
- 카테고리/시간 필터 + 도시 선택
- Google Maps / 웹사이트 outlink
- 언어: 한국어 기본, 영어 지원

5.2 Phase 2 — SNS Integration
- TikTok/Instagram 해시태그 트렌드 수집
- Buzz Anomaly Detection (Welford's algorithm)
- SNS 콘텐츠 임베드
- 유저 제보 시스템
- AI Hot Brief Groq LLM 연동
- Buzz Alert 푸시 알림
- SNS 공유 카드

5.3 Phase 3 — World Expansion
- 유럽/북미 도시 확장
- 모바일 최적화 (PWA)
- 예약 연동

6. Success Metrics

6.1 MVP (3개월)
- MAU 1,000+
- 세션당 평균 체류시간 3분+
- Detail Card 클릭률 (CTR) 15%+
- SNS 공유 전환율 5%+

6.2 Phase 2 (6개월)
- MAU 10,000+
- 유저 제보 월 500건+
- 도시 20개 이상
- 첫 수익 발생

7. Reference
- Architecture Model: world-monitor.com (github.com/koala73/worldmonitor)
- UI Prototype: docs/ref/HotMap_Prototype.html
- Tech Stack: TypeScript + Vite + MapLibre GL + Vercel + Google Places API

— END OF DOCUMENT —
