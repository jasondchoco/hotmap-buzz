/**
 * HotMap — Overpass API Enrichment (OpenStreetMap)
 *
 * API 키 불필요. 완전 무료.
 * 각 레스토랑 좌표 반경 50m 내 OSM 데이터를 조회하여 보강.
 * 보강 필드: cuisine, wheelchair, outdoor_seating, internet_access
 *
 * 실행:
 *   npx tsx scripts/enrich-overpass.ts                    # 전체 도시 + 전체 언어
 *   npx tsx scripts/enrich-overpass.ts --city=seoul       # 서울만, 전체 언어
 *   npx tsx scripts/enrich-overpass.ts --city=seoul --lang=ko
 */

import { readFileSync, writeFileSync, readdirSync } from 'fs'
import { resolve } from 'path'

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter'
const RATE_LIMIT_MS = 3000 // 3초 간격 (공공 서버 예의 — 429 방지)
const MATCH_RADIUS_M = 50  // 매칭 반경 50m
const MAX_RETRIES = 3      // 429/504 발생 시 재시도 횟수

interface OsmTags {
  cuisine?: string
  wheelchair?: string
  outdoor_seating?: string
  internet_access?: string
  name?: string
  [key: string]: string | undefined
}

interface OsmElement {
  type: string
  id: number
  lat?: number
  lon?: number
  center?: { lat: number; lon: number }
  tags?: OsmTags
}

interface Restaurant {
  name: string
  lat: number
  lng: number
  signals: { src: string; text: string; time: string }[]
  cuisine?: string
  wheelchair?: string
  outdoor_seating?: string
  internet_access?: string
  [key: string]: unknown
}

interface CityData {
  restaurants: Restaurant[]
  [key: string]: unknown
}

// Haversine 거리 계산 (미터)
function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

// Overpass QL 쿼리 — 좌표 반경 내 amenity=restaurant|cafe node/way 조회
function buildQuery(lat: number, lng: number, radius: number): string {
  return `
[out:json][timeout:25];
(
  node["amenity"~"restaurant|cafe|bar|fast_food"](around:${radius},${lat},${lng});
  way["amenity"~"restaurant|cafe|bar|fast_food"](around:${radius},${lat},${lng});
);
out center tags;
`.trim()
}

async function fetchOverpass(query: string, attempt = 1): Promise<OsmElement[]> {
  const res = await fetch(OVERPASS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `data=${encodeURIComponent(query)}`,
  })

  if (res.status === 429 || res.status === 504) {
    if (attempt <= MAX_RETRIES) {
      const waitMs = RATE_LIMIT_MS * attempt * 2 // 6s, 12s, 18s 지수 증가
      console.log(`    [RETRY ${attempt}/${MAX_RETRIES}] HTTP ${res.status} — ${waitMs / 1000}초 대기 후 재시도`)
      await sleep(waitMs)
      return fetchOverpass(query, attempt + 1)
    }
    const text = await res.text()
    throw new Error(`Overpass API error ${res.status} (재시도 ${MAX_RETRIES}회 실패): ${text.slice(0, 100)}`)
  }

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Overpass API error ${res.status}: ${text.slice(0, 200)}`)
  }

  const json = await res.json()
  return (json.elements || []) as OsmElement[]
}

// 이름 유사도 체크 (느슨한 포함 여부)
function nameMatches(restaurantName: string, osmName: string | undefined): boolean {
  if (!osmName) return false
  const normalize = (s: string) => s.toLowerCase().replace(/[^\w\s]/g, '').trim()
  const a = normalize(restaurantName)
  const b = normalize(osmName)
  if (a.includes(b) || b.includes(a)) return true
  const aWords = new Set(a.split(/\s+/).filter(w => w.length > 2))
  const bWords = b.split(/\s+/).filter(w => w.length > 2)
  return bWords.filter(w => aWords.has(w)).length >= 1
}

// OSM elements 중 가장 가까운 element 반환
// 우선순위: 이름 매칭 + 거리 → 이름 불일치여도 20m 이내면 허용
function findClosestElement(
  restaurantName: string,
  lat: number,
  lng: number,
  elements: OsmElement[]
): { element: OsmElement; distance: number } | null {
  let bestMatch: OsmElement | null = null
  let bestDist = Infinity
  let closestAny: OsmElement | null = null
  let closestAnyDist = Infinity

  for (const el of elements) {
    const elLat = el.lat ?? el.center?.lat
    const elLon = el.lon ?? el.center?.lon
    if (elLat == null || elLon == null) continue

    const dist = haversineDistance(lat, lng, elLat, elLon)

    // 이름 매칭 우선
    if (nameMatches(restaurantName, el.tags?.name) ||
        nameMatches(restaurantName, el.tags?.['name:en']) ||
        nameMatches(restaurantName, el.tags?.['name:ko'])) {
      if (dist < bestDist) {
        bestDist = dist
        bestMatch = el
      }
    }

    // 가장 가까운 것 (이름 무관)
    if (dist < closestAnyDist) {
      closestAnyDist = dist
      closestAny = el
    }
  }

  // 이름 매칭 있으면 우선 사용, 없으면 20m 이내인 경우만 허용
  if (bestMatch) return { element: bestMatch, distance: bestDist }
  if (closestAny && closestAnyDist <= 20) return { element: closestAny, distance: closestAnyDist }
  return null
}

function sleep(ms: number) {
  return new Promise(r => setTimeout(r, ms))
}

// 커맨드 라인 인수 파싱
const args = process.argv.slice(2)
const cityArg = args.find(a => a.startsWith('--city='))?.split('=')[1]
const langArg = args.find(a => a.startsWith('--lang='))?.split('=')[1] as 'ko' | 'en' | undefined

const DATA_ROOT = resolve(import.meta.dirname, '..', 'public', 'data')

async function enrichCity(cityId: string, lang: 'ko' | 'en'): Promise<void> {
  const filePath = resolve(DATA_ROOT, lang, `${cityId}.json`)

  let cityData: CityData
  try {
    cityData = JSON.parse(readFileSync(filePath, 'utf-8')) as CityData
  } catch {
    console.log(`  [SKIP] ${filePath} 파일 없음`)
    return
  }

  const restaurants = cityData.restaurants
  console.log(`\n[${lang}] ${cityId} — ${restaurants.length}개 레스토랑 보강 시작`)

  let enrichedCount = 0

  for (let i = 0; i < restaurants.length; i++) {
    const rest = restaurants[i]
    // OSM 데이터 이미 있으면 스킵 (cuisine 또는 osm signal 존재)
    const hasOsm = rest.cuisine || rest.signals?.some((s: any) => s.src === 'osm')
    if (hasOsm) {
      console.log(`  [${i + 1}/${restaurants.length}] ${rest.name} — OSM 이미 있음, 스킵`)
      continue
    }
    console.log(`  [${i + 1}/${restaurants.length}] ${rest.name}`)

    let elements: OsmElement[] = []
    try {
      const query = buildQuery(rest.lat, rest.lng, MATCH_RADIUS_M)
      elements = await fetchOverpass(query)
    } catch (err) {
      console.log(`    [ERROR] Overpass 쿼리 실패: ${(err as Error).message}`)
      await sleep(RATE_LIMIT_MS)
      continue
    }

    const match = findClosestElement(rest.name, rest.lat, rest.lng, elements)

    if (match && match.distance <= MATCH_RADIUS_M) {
      const tags = match.element.tags || {}
      console.log(`    [MATCH] 거리 ${Math.round(match.distance)}m — OSM tags: ${JSON.stringify(tags)}`)

      // 기존 필드는 건드리지 않고 추가만 (Google→FSQ→OSM 우선순위)
      if (tags.cuisine && !rest.cuisine) rest.cuisine = tags.cuisine
      if (tags.wheelchair && !rest.wheelchair) rest.wheelchair = tags.wheelchair
      if (tags.outdoor_seating && !rest.outdoor_seating) rest.outdoor_seating = tags.outdoor_seating
      if (tags.internet_access && !rest.internet_access) rest.internet_access = tags.internet_access
      // 추가 OSM 필드
      if (tags.smoking && !rest.smoking) rest.smoking = tags.smoking
      if (tags.reservation && !rest.reservation) rest.reservation = tags.reservation
      if (tags.opening_hours && !rest.openingHours?.length) rest.osm_hours = tags.opening_hours
      if (tags.phone && !rest.phone) rest.phone = tags.phone
      if (tags.website && !rest.websiteUri) rest.websiteUri = tags.website
      if (tags['name:ko'] && !rest.nameLocal) rest.nameLocal = tags['name:ko']
      if (tags['name:en'] && !rest.nameEn) rest.nameEn = tags['name:en']
      if (tags['payment:credit_cards']) rest.payment_cards = tags['payment:credit_cards']
      if (tags['payment:cash']) rest.payment_cash = tags['payment:cash']

      // signals에 OSM 정보 append (기존 google 시그널 유지)
      const osmSignalTexts: string[] = []
      if (tags.wheelchair === 'yes') osmSignalTexts.push('wheelchair accessible')
      if (tags.outdoor_seating === 'yes') osmSignalTexts.push('outdoor seating')
      if (tags.internet_access === 'wlan' || tags.internet_access === 'yes') osmSignalTexts.push('WiFi available')
      if (tags.cuisine) osmSignalTexts.push(`cuisine: ${tags.cuisine}`)
      if (tags.smoking === 'no') osmSignalTexts.push('non-smoking')
      if (tags.reservation) osmSignalTexts.push(`reservation: ${tags.reservation}`)

      if (osmSignalTexts.length > 0) {
        const alreadyHasOsm = rest.signals.some(s => s.src === 'osm')
        if (!alreadyHasOsm) {
          rest.signals.push({
            src: 'osm',
            text: osmSignalTexts.join(' · '),
            time: '1d',
          })
        }
      }

      enrichedCount++
    } else {
      console.log(`    [NO MATCH] 반경 ${MATCH_RADIUS_M}m 내 OSM 데이터 없음`)
    }

    // rate limit 준수
    await sleep(RATE_LIMIT_MS)
  }

  // 같은 경로에 덮어쓰기
  writeFileSync(filePath, JSON.stringify(cityData, null, 2), 'utf-8')
  console.log(`\n[${lang}] ${cityId} 완료 — ${enrichedCount}/${restaurants.length}개 보강됨 → ${filePath}`)
}

async function main() {
  console.log('HotMap Enrichment — Overpass API (OpenStreetMap)')
  console.log(`실행 시각: ${new Date().toISOString()}`)

  const langs: ('ko' | 'en')[] = langArg ? [langArg] : ['ko', 'en']

  // 처리할 도시 목록 결정
  let cities: string[]
  if (cityArg) {
    cities = [cityArg]
  } else {
    // public/data/ko/ 디렉토리에서 도시 목록 자동 감지
    try {
      cities = readdirSync(resolve(DATA_ROOT, 'ko'))
        .filter(f => f.endsWith('.json'))
        .map(f => f.replace('.json', ''))
    } catch {
      console.error('[ERROR] public/data/ko/ 디렉토리를 읽을 수 없습니다.')
      process.exit(1)
    }
  }

  console.log(`대상 도시: ${cities.join(', ')}`)
  console.log(`대상 언어: ${langs.join(', ')}`)
  console.log(`rate limit: ${RATE_LIMIT_MS / 1000}초/요청\n`)

  for (const lang of langs) {
    for (const city of cities) {
      try {
        await enrichCity(city, lang)
      } catch (err) {
        console.error(`[ERROR] ${lang}/${city} 처리 실패:`, err)
      }
    }
  }

  console.log('\n완료!')
}

main()
