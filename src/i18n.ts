export type Lang = 'ko' | 'en'

const translations: Record<string, Record<Lang, string>> = {
  signalChain: { ko: 'Signal Chain', en: 'Signal Chain' },
  aiBrief: { ko: 'AI Hot Brief', en: 'AI Hot Brief' },
  buzzScore: { ko: 'BUZZ SCORE', en: 'BUZZ SCORE' },
  city: { ko: 'CITY', en: 'CITY' },
  signals: { ko: 'SIGNALS', en: 'SIGNALS' },
  hotZones: { ko: 'HOT ZONES', en: 'HOT ZONES' },
  updated: { ko: '업데이트', en: 'Updated' },
  noData: { ko: '데이터 없음', en: 'No data' },
  comingSoon: { ko: '이 도시는 곧 지원됩니다', en: 'Coming soon' },
  preparing: { ko: '데이터 수집 준비 중...', en: 'Preparing data...' },
  analyzing: { ko: '데이터 분석 중...', en: 'Analyzing data...' },
  googleMaps: { ko: '📍 Google Maps', en: '📍 Google Maps' },
  website: { ko: '🌐 웹사이트', en: '🌐 Website' },
  reviewHighlights: { ko: '리뷰 하이라이트', en: 'Review Highlights' },
  details: { ko: '상세 정보', en: 'Details' },
  signalsLabel: { ko: '시그널', en: 'Signals' },
  openNow: { ko: '영업중', en: 'Open' },
  closed: { ko: '마감', en: 'Closed' },
  dineIn: { ko: '매장식사', en: 'Dine-in' },
  takeout: { ko: '테이크아웃', en: 'Takeout' },
  delivery: { ko: '배달', en: 'Delivery' },
  ago: { ko: 'ago', en: 'ago' },
  menuPreparing: { ko: '대표 메뉴 정보 준비 중', en: 'Menu info coming soon' },
  notLinked: { ko: '미연동', en: 'Not linked' },
  noResults: { ko: '선택된 카테고리에 해당하는 맛집이 없습니다', en: 'No restaurants match the selected filters' },
  networkError: { ko: '데이터 로드 실패. 네트워크를 확인해주세요.', en: 'Failed to load data. Check your connection.' },
}

let currentLang: Lang = 'ko'

export function setLang(lang: Lang) {
  currentLang = lang
  localStorage.setItem('hotmap-lang', lang)
}

export function getLang(): Lang {
  return currentLang
}

export function initLang() {
  const saved = localStorage.getItem('hotmap-lang') as Lang | null
  if (saved === 'ko' || saved === 'en') {
    currentLang = saved
  }
}

export function t(key: string): string {
  return translations[key]?.[currentLang] ?? key
}
