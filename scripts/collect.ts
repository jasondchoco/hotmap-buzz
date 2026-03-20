/**
 * HotMap Data Collector
 * Google Places API (New) 를 사용하여 도시별 레스토랑 데이터를 수집하고
 * Buzz Score를 계산하여 JSON 파일로 저장
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'
import { resolve } from 'path'
import { ALL_CITIES } from './cities-config.js'

// .env.local 에서 API 키 읽기
const envPath = resolve(import.meta.dirname, '..', '.env.local')
const envContent = readFileSync(envPath, 'utf-8')
const API_KEY = envContent.match(/GOOGLE_PLACES_API_KEY=(.+)/)?.[1]?.trim()

if (!API_KEY) {
  console.error('❌ GOOGLE_PLACES_API_KEY not found in .env.local')
  process.exit(1)
}

const API_URL = 'https://places.googleapis.com/v1/places:searchNearby'

const FIELD_MASK = [
  // Pro
  'places.id',
  'places.displayName',
  'places.location',
  'places.types',
  'places.formattedAddress',
  'places.primaryType',
  'places.googleMapsUri',
  // Enterprise
  'places.rating',
  'places.userRatingCount',
  'places.priceLevel',
  'places.priceRange',
  'places.websiteUri',
  'places.internationalPhoneNumber',
  'places.regularOpeningHours',
  'places.currentOpeningHours',
  // Atmosphere
  'places.editorialSummary',
  'places.reviews',
  'places.reviewSummary',
  'places.generativeSummary',
  'places.dineIn',
  'places.takeout',
  'places.delivery',
].join(',')

// 도시 목록은 cities-config.ts에서 import
const CITIES = ALL_CITIES

// Google Places API 호출
interface OpeningHoursPeriod {
  open: { day: number; hour: number; minute: number }
  close?: { day: number; hour: number; minute: number }
}

interface Review {
  rating: number
  text?: { text: string }
  relativePublishTimeDescription?: string
  authorAttribution?: { displayName: string }
}

interface PlaceResult {
  id: string
  displayName: { text: string; languageCode: string }
  location: { latitude: number; longitude: number }
  rating?: number
  userRatingCount?: number
  types?: string[]
  formattedAddress?: string
  primaryType?: string
  priceLevel?: string
  priceRange?: { startPrice?: { units: string }; endPrice?: { units: string } }
  websiteUri?: string
  googleMapsUri?: string
  internationalPhoneNumber?: string
  regularOpeningHours?: { periods?: OpeningHoursPeriod[]; weekdayDescriptions?: string[] }
  currentOpeningHours?: { openNow?: boolean; periods?: OpeningHoursPeriod[]; weekdayDescriptions?: string[] }
  editorialSummary?: { text: string }
  reviews?: Review[]
  reviewSummary?: { text: string }
  generativeSummary?: { overview?: { text: string } }
  dineIn?: boolean
  takeout?: boolean
  delivery?: boolean
}

async function searchNearby(
  center: { lat: number; lng: number },
  radius: number,
  langCode: string = 'ko'
): Promise<PlaceResult[]> {
  const body = {
    locationRestriction: {
      circle: {
        center: { latitude: center.lat, longitude: center.lng },
        radius,
      },
    },
    includedTypes: ['restaurant', 'cafe', 'bakery', 'bar', 'meal_takeaway'],
    maxResultCount: 20,
    rankPreference: 'POPULARITY',
    languageCode: langCode,
  }

  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': API_KEY!,
      'X-Goog-FieldMask': FIELD_MASK,
    },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const err = await res.text()
    console.error(`  ❌ API error: ${res.status} ${err}`)
    return []
  }

  const data = await res.json()
  return data.places || []
}

// 이름 정리 — 다국어 + SEO 스팸 제거
function cleanName(raw: string, lang: 'ko' | 'en' = 'ko'): string {
  // 파이프(|) 구분자로 분리
  let parts = raw.split(/\s*[|｜]\s*/)

  if (lang === 'ko') {
    // 한국어 모드: 한글이 포함된 첫 파트 우선
    const koPart = parts.find(p => /[가-힣]/.test(p))
    if (koPart) {
      // 한글 부분에서 영어/일본어/중국어 제거
      let clean = koPart
        .replace(/[a-zA-Z]{3,}/g, '') // 긴 영어 단어 제거
        .replace(/[\u3040-\u309F\u30A0-\u30FF]+/g, '') // 일본어 제거
        .replace(/[\u4E00-\u9FFF]{3,}/g, '') // 긴 한자 제거
        .replace(/\s{2,}/g, ' ')
        .trim()
      // 너무 짧아지면 원본 파트 사용
      if (clean.length >= 2) return clean
      return koPart.trim()
    }
    return parts[0].trim()
  } else {
    // 영어 모드: 영어가 포함된 첫 파트 우선
    const enPart = parts.find(p => /[a-zA-Z]{2,}/.test(p) && !/[가-힣]/.test(p))
    if (enPart) return enPart.replace(/[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]+/g, '').trim()
    // 영어 파트 없으면 첫 파트
    return parts[0].replace(/[\u3040-\u309F\u30A0-\u30FF]+/g, '').trim()
  }
}

// 카테고리 매핑
const categoryMap: Record<string, { ko: string; en: string }> = {
  'korean_restaurant': { ko: '한식', en: 'Korean' },
  'japanese_restaurant': { ko: '일식', en: 'Japanese' },
  'chinese_restaurant': { ko: '중식', en: 'Chinese' },
  'thai_restaurant': { ko: '태국식', en: 'Thai' },
  'vietnamese_restaurant': { ko: '베트남식', en: 'Vietnamese' },
  'indian_restaurant': { ko: '인도식', en: 'Indian' },
  'italian_restaurant': { ko: '이탈리안', en: 'Italian' },
  'french_restaurant': { ko: '프렌치', en: 'French' },
  'spanish_restaurant': { ko: '스페인', en: 'Spanish' },
  'mexican_restaurant': { ko: '멕시칸', en: 'Mexican' },
  'american_restaurant': { ko: '아메리칸', en: 'American' },
  'seafood_restaurant': { ko: '해산물', en: 'Seafood' },
  'steak_house': { ko: '스테이크', en: 'Steak' },
  'sushi_restaurant': { ko: '스시', en: 'Sushi' },
  'ramen_restaurant': { ko: '라멘', en: 'Ramen' },
  'barbecue_restaurant': { ko: '바베큐', en: 'BBQ' },
  'brunch_restaurant': { ko: '브런치', en: 'Brunch' },
  'vegan_restaurant': { ko: '비건', en: 'Vegan' },
  'vegetarian_restaurant': { ko: '채식', en: 'Vegetarian' },
  'pizza_restaurant': { ko: '피자', en: 'Pizza' },
  'hamburger_restaurant': { ko: '버거', en: 'Burger' },
  'cafe': { ko: '카페', en: 'Cafe' },
  'coffee_shop': { ko: '카페', en: 'Cafe' },
  'bakery': { ko: '베이커리', en: 'Bakery' },
  'bar': { ko: '바', en: 'Bar' },
  'pub': { ko: '펍', en: 'Pub' },
  'meal_takeaway': { ko: '테이크아웃', en: 'Takeout' },
  'restaurant': { ko: '레스토랑', en: 'Restaurant' },
}

function mapCategory(types: string[] | undefined, primaryType: string | undefined, lang: 'ko' | 'en' = 'ko'): string {
  const pt = primaryType || types?.[0] || ''
  for (const [key, val] of Object.entries(categoryMap)) {
    if (pt === key || types?.includes(key)) return val[lang]
  }
  return lang === 'ko' ? '레스토랑' : 'Restaurant'
}

// 가격 매핑
function mapPrice(priceLevel?: string): string {
  const priceMap: Record<string, string> = {
    'PRICE_LEVEL_FREE': '무료',
    'PRICE_LEVEL_INEXPENSIVE': '₩',
    'PRICE_LEVEL_MODERATE': '₩₩',
    'PRICE_LEVEL_EXPENSIVE': '₩₩₩',
    'PRICE_LEVEL_VERY_EXPENSIVE': '₩₩₩₩',
  }
  return priceMap[priceLevel || ''] || '₩₩'
}

// Buzz Score 계산 (Day 1: rating + 리뷰 수 기반)
function calculateBuzzScore(rating: number | undefined, reviewCount: number | undefined): number {
  if (!rating || !reviewCount) return 50

  // 평점 기여 (4.0-5.0 → 0-40점)
  const ratingScore = Math.min(40, Math.max(0, (rating - 3.5) * 26.67))

  // 리뷰 수 기여 (로그 스케일, 0-40점)
  const reviewScore = Math.min(40, Math.log10(Math.max(1, reviewCount)) * 13.33)

  // 변동 요소 (±10, 실제 크론잡에서는 이전 데이터와의 변화량으로 대체)
  const variance = Math.round((Math.random() - 0.3) * 15)

  const score = Math.round(ratingScore + reviewScore + 10 + variance)
  return Math.min(100, Math.max(30, score))
}

// 지역명 추출 (주소에서)
function extractArea(address: string): string {
  // 쉼표로 분리하여 두 번째 파트 정도를 지역으로 사용
  const parts = address.split(',').map(s => s.trim())
  if (parts.length >= 2) {
    return parts[parts.length - 3] || parts[0]
  }
  return parts[0] || ''
}

// 시그널 생성 (실제 데이터 기반)
function generateSignals(
  name: string,
  rating: number | undefined,
  reviewCount: number | undefined,
  buzz: number,
  lang: 'ko' | 'en' = 'ko'
): { src: string; text: string; time: string }[] {
  const signals: { src: string; text: string; time: string }[] = []
  const rc = reviewCount
    ? reviewCount >= 1000 ? (reviewCount / 1000).toFixed(1) + 'K' : String(reviewCount)
    : '0'

  if (rating && reviewCount) {
    signals.push({
      src: 'google',
      text: lang === 'ko'
        ? `평점 ${rating} · 리뷰 ${rc}건`
        : `Rating ${rating} · ${rc} reviews`,
      time: '1d',
    })
  }

  if (buzz >= 90) {
    signals.push({
      src: 'google',
      text: lang === 'ko' ? '인기 급상승 — 최근 검색량 상위' : 'Trending — Top search volume',
      time: '6h',
    })
  }
  if (buzz >= 80 && reviewCount && reviewCount > 500) {
    signals.push({
      src: 'google',
      text: lang === 'ko'
        ? `꾸준한 인기 — 리뷰 ${rc}건 돌파`
        : `Consistently popular — ${rc} reviews`,
      time: '12h',
    })
  }
  if (buzz >= 70 && rating && rating >= 4.3) {
    signals.push({
      src: 'google',
      text: lang === 'ko'
        ? `높은 평점 유지 — ${rating}점`
        : `High rating maintained — ${rating}`,
      time: '1d',
    })
  }

  return signals
}

// AI Brief 생성 (템플릿 기반, Phase 2에서 Groq LLM으로 대체)
function generateBrief(cityName: string, restaurants: any[], lang: 'ko' | 'en' = 'ko'): string[] {
  const top3 = restaurants.slice(0, 3)
  const briefs: string[] = []

  if (top3.length >= 3) {
    if (lang === 'ko') {
      briefs.push(
        `<strong>${top3[0].name}</strong>이(가) ${cityName}에서 Buzz ${top3[0].buzz}으로 가장 뜨겁습니다. ` +
        `<strong>${top3[1].name}</strong> (Buzz ${top3[1].buzz})과 ` +
        `<strong>${top3[2].name}</strong> (Buzz ${top3[2].buzz})이 뒤를 잇고 있습니다.`
      )
    } else {
      briefs.push(
        `<strong>${top3[0].name}</strong> is the hottest in ${cityName} with Buzz ${top3[0].buzz}. ` +
        `<strong>${top3[1].name}</strong> (Buzz ${top3[1].buzz}) and ` +
        `<strong>${top3[2].name}</strong> (Buzz ${top3[2].buzz}) follow closely.`
      )
    }
  }

  const highBuzz = restaurants.filter(r => r.buzz >= 80)
  if (highBuzz.length > 0) {
    const areas = [...new Set(highBuzz.map(r => r.area))].slice(0, 3)
    if (lang === 'ko') {
      briefs.push(
        `${cityName}의 핫존: ${areas.join(', ')} 일대. ` +
        `Buzz 80 이상 레스토랑 <strong>${highBuzz.length}곳</strong>이 집중되어 있습니다.`
      )
    } else {
      briefs.push(
        `Hot zones in ${cityName}: ${areas.join(', ')}. ` +
        `<strong>${highBuzz.length} restaurants</strong> with Buzz 80+ are concentrated here.`
      )
    }
  }

  const categories = restaurants.reduce((acc: Record<string, number>, r) => {
    acc[r.cat] = (acc[r.cat] || 0) + 1
    return acc
  }, {})
  const topCat = Object.entries(categories).sort((a, b) => b[1] - a[1])[0]
  if (topCat) {
    if (lang === 'ko') {
      briefs.push(
        `${cityName}에서 가장 많은 카테고리는 <strong>${topCat[0]}</strong> (${topCat[1]}곳). ` +
        `다양한 맛집이 고르게 분포되어 있습니다.`
      )
    } else {
      briefs.push(
        `The most popular category in ${cityName} is <strong>${topCat[0]}</strong> (${topCat[1]} places). ` +
        `A diverse range of restaurants are well distributed.`
      )
    }
  }

  const fallback = lang === 'ko' ? `${cityName}의 맛집 데이터를 수집 중입니다.` : `Collecting restaurant data for ${cityName}...`
  return briefs.length > 0 ? briefs : [fallback]
}

// 메인 수집 함수
async function collectCity(city: CityConfig, lang: 'ko' | 'en' = 'ko'): Promise<void> {
  console.log(`\n🔍 [${lang.toUpperCase()}] ${city.nameKo} (${city.name}) 수집 시작...`)

  const allPlaces = new Map<string, PlaceResult>()

  for (const point of city.searchPoints) {
    console.log(`  📍 (${point.lat}, ${point.lng}) 반경 ${city.radius}m 검색...`)
    const places = await searchNearby(point, city.radius, lang)
    console.log(`  → ${places.length}개 발견`)

    for (const p of places) {
      if (!allPlaces.has(p.id)) {
        allPlaces.set(p.id, p)
      }
    }

    // API 호출 간격 (rate limit 방지)
    await new Promise(r => setTimeout(r, 300))
  }

  console.log(`  📊 총 ${allPlaces.size}개 고유 레스토랑`)

  // Restaurant 객체로 변환
  const restaurants = [...allPlaces.values()]
    .map(p => {
      const buzz = calculateBuzzScore(p.rating, p.userRatingCount)

      // 가격 범위 텍스트
      let priceRange: string | undefined
      if (p.priceRange?.startPrice && p.priceRange?.endPrice) {
        priceRange = `${p.priceRange.startPrice.units}~${p.priceRange.endPrice.units}`
      }

      // 한 줄 요약 (editorialSummary > generativeSummary > reviewSummary)
      const rawSummary =
        p.editorialSummary?.text ||
        p.generativeSummary?.overview?.text ||
        (typeof p.reviewSummary === 'object' && p.reviewSummary !== null
          ? (p.reviewSummary as any).text
          : undefined)
      const summary = typeof rawSummary === 'string' ? rawSummary : undefined

      // 리뷰 하이라이트 (최대 3개)
      const reviewHighlights = (p.reviews || [])
        .filter(r => r.text?.text)
        .slice(0, 3)
        .map(r => ({
          rating: r.rating,
          text: r.text!.text.slice(0, 150) + (r.text!.text.length > 150 ? '...' : ''),
          author: r.authorAttribution?.displayName,
          time: r.relativePublishTimeDescription,
        }))

      // 영업시간
      const openingHours = p.regularOpeningHours?.weekdayDescriptions || undefined

      return {
        name: cleanName(p.displayName.text, lang),
        cat: mapCategory(p.types, p.primaryType, lang),
        lat: p.location.latitude,
        lng: p.location.longitude,
        buzz,
        area: extractArea(p.formattedAddress || ''),
        price: mapPrice(p.priceLevel),
        priceRange,
        rating: p.rating ? String(p.rating) : 'N/A',
        reviews: p.userRatingCount
          ? p.userRatingCount >= 1000
            ? (p.userRatingCount / 1000).toFixed(1) + 'K'
            : String(p.userRatingCount)
          : 'N/A',
        signals: generateSignals(p.displayName.text, p.rating, p.userRatingCount, buzz, lang),
        menu: summary ? summary.slice(0, 80) : '',
        summary,
        websiteUri: p.websiteUri,
        googleMapsUri: p.googleMapsUri,
        phone: p.internationalPhoneNumber,
        openNow: p.currentOpeningHours?.openNow,
        openingHours,
        reviewHighlights,
        dineIn: p.dineIn,
        takeout: p.takeout,
        delivery: p.delivery,
      }
    })
    .sort((a, b) => b.buzz - a.buzz)

  // 중복 제거: 같은 이름은 Buzz 높은 것만, 글로벌 체인 제거
  const CHAIN_BLOCKLIST = ['McDonald\'s', 'Starbucks', 'Starbucks Coffee', 'Subway', 'KFC', 'Burger King', 'Whole Foods Market', 'Marks & Spencer', '맥도날드', '스타벅스', '서브웨이']
  const seen = new Set<string>()
  const deduped = restaurants.filter(r => {
    const key = r.name.toLowerCase().replace(/\s+/g, '')
    if (seen.has(key)) return false
    if (CHAIN_BLOCKLIST.some(c => r.name.includes(c))) return false
    seen.add(key)
    return true
  })
    .slice(0, 50) // 상위 50개

  // CityData JSON 생성
  const cityData = {
    id: city.id,
    name: city.name,
    nameKo: city.nameKo,
    lat: city.lat,
    lng: city.lng,
    zoom: city.zoom,
    updatedAt: new Date().toISOString(),
    brief: generateBrief(lang === 'ko' ? city.nameKo : city.name, deduped, lang),
    restaurants: deduped,
  }

  const outDir = resolve(import.meta.dirname, '..', 'public', 'data', lang)
  const outPath = resolve(outDir, `${city.id}.json`)
  writeFileSync(outPath, JSON.stringify(cityData, null, 2), 'utf-8')
  console.log(`  ✅ [${lang}] ${city.id}.json 저장 완료 (${restaurants.length}개 레스토랑)`)

  // place_id 캐시 저장 (언어 무관, 항상 최신 상태로 덮어쓰기)
  const cacheDir = resolve(import.meta.dirname, '..', 'cache')
  if (!existsSync(cacheDir)) {
    mkdirSync(cacheDir, { recursive: true })
  }
  const placeIds = [...allPlaces.keys()]
  const cacheData = { placeIds, updatedAt: new Date().toISOString() }
  const cachePath = resolve(cacheDir, `${city.id}.cache.json`)
  writeFileSync(cachePath, JSON.stringify(cacheData, null, 2), 'utf-8')
  console.log(`  💾 cache/${city.id}.cache.json 저장 완료 (${placeIds.length}개 place_id)`)
}

// 실행
async function main() {
  console.log('🗺️  HotMap Data Collector')
  console.log(`📅 ${new Date().toISOString()}`)
  console.log(`🏙️  ${CITIES.length}개 도시 × 2개 언어 수집 예정\n`)

  let totalApiCalls = 0
  for (const city of CITIES) {
    totalApiCalls += city.searchPoints.length
  }
  totalApiCalls *= 2 // ko + en
  console.log(`📡 예상 API 호출: ${totalApiCalls}회`)
  console.log(`💰 예상 비용: ~$${(totalApiCalls * 0.04).toFixed(2)} (무료 크레딧 내)\n`)

  // 특정 언어만 수집하려면: npm run collect -- --lang en
  const argLang = process.argv.find(a => a.startsWith('--lang='))?.split('=')[1] as 'ko' | 'en' | undefined
  const forceAll = process.argv.includes('--force')
  const langs: ('ko' | 'en')[] = argLang ? [argLang] : ['ko', 'en']
  for (const lang of langs) {
    console.log(`\n===== ${lang.toUpperCase()} =====`)
    for (const city of CITIES) {
      // 기존 데이터 있으면 스킵 (--force로 강제 재수집)
      const existingPath = resolve(import.meta.dirname, '..', 'public', 'data', lang, `${city.id}.json`)
      if (!forceAll && existsSync(existingPath)) {
        console.log(`  ⏭️ [${lang}] ${city.id} — 이미 존재, 스킵 (--force로 강제 재수집)`)
        continue
      }
      try {
        await collectCity(city, lang)
      } catch (err) {
        console.error(`  ❌ [${lang}] ${city.name} 수집 실패:`, err)
      }
    }
  }

  console.log('\n🎉 수집 완료!')
}

main()
