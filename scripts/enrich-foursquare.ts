/**
 * HotMap — Foursquare Places API Enrichment
 *
 * 무료 100K 콜/월 제한.
 * .env.local에 FSQ_API_KEY 필요. 없으면 경고 후 종료.
 * 보강 필드: fsq_rating, fsq_popularity
 * signals에 { src: 'foursquare', text: '...', time: '1d' } append
 *
 * 실행:
 *   npx tsx scripts/enrich-foursquare.ts                    # 전체 도시 + 전체 언어
 *   npx tsx scripts/enrich-foursquare.ts --city=seoul       # 서울만, 전체 언어
 *   npx tsx scripts/enrich-foursquare.ts --city=seoul --lang=ko
 *
 * Foursquare API 키 발급: https://foursquare.com/developers/
 */

import { readFileSync, writeFileSync, readdirSync } from 'fs'
import { resolve } from 'path'

const FSQ_SEARCH_URL = 'https://places-api.foursquare.com/places/search'
const RATE_LIMIT_MS = 300  // Foursquare는 100K/월이므로 여유 있음

// .env.local에서 API 키 읽기
const envPath = resolve(import.meta.dirname, '..', '.env.local')
let FSQ_API_KEY: string | undefined

try {
  const envContent = readFileSync(envPath, 'utf-8')
  FSQ_API_KEY = envContent.match(/FSQ_SERVICE_KEY=(.+)/)?.[1]?.trim() || envContent.match(/FSQ_API_KEY=(.+)/)?.[1]?.trim()
} catch {
  // .env.local 파일 없음
}

if (!FSQ_API_KEY) {
  console.warn('[WARNING] FSQ_API_KEY가 .env.local에 없습니다. 스크립트를 종료합니다.')
  console.warn('  .env.local에 다음을 추가하세요: FSQ_API_KEY=your_key_here')
  console.warn('  Foursquare API 키 발급: https://foursquare.com/developers/')
  process.exit(0)
}

interface FsqPlace {
  fsq_id: string
  name: string
  geocodes: {
    main: { latitude: number; longitude: number }
    rooftop?: { latitude: number; longitude: number }
  }
  rating?: number      // 0–10 스케일
  popularity?: number  // 0–1 스케일
  stats?: {
    total_ratings?: number
    total_tips?: number
    total_photos?: number
  }
  categories?: { id: number; name: string; icon: { prefix: string; suffix: string } }[]
  link?: string
  distance?: number    // 미터 (API가 제공하는 경우)
}

interface FsqSearchResponse {
  results: FsqPlace[]
  context?: { geo_bounds?: unknown }
}

interface Restaurant {
  name: string
  lat: number
  lng: number
  signals: { src: string; text: string; time: string }[]
  fsq_rating?: number
  fsq_popularity?: number
  fsq_id?: string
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

function sleep(ms: number) {
  return new Promise(r => setTimeout(r, ms))
}

// Foursquare Place Search — 좌표 + 이름으로 검색
// fields 파라미터로 rating, popularity를 명시 요청 (v3 API는 기본 응답에 포함 안 됨)
async function searchFoursquare(
  name: string,
  lat: number,
  lng: number
): Promise<FsqPlace[]> {
  const params = new URLSearchParams({
    query: name,
    ll: `${lat},${lng}`,
    radius: '100',     // 100m 반경
    limit: '5',
    sort: 'distance',
    categories: '13000', // Food 카테고리 (https://docs.foursquare.com/data-products/docs/categories)
    fields: 'fsq_id,name,geocodes,rating,popularity,stats,categories,link',
  })

  const res = await fetch(`${FSQ_SEARCH_URL}?${params}`, {
    headers: {
      'Authorization': `Bearer ${FSQ_API_KEY!}`,
      'X-Places-Api-Version': '2025-06-17',
      Accept: 'application/json',
    },
  })

  if (res.status === 429) {
    const retryAfter = res.headers.get('Retry-After') || '60'
    throw new Error(`Foursquare API rate limit 초과. ${retryAfter}초 후 재시도하세요.`)
  }

  if (res.status === 401) {
    throw new Error('Foursquare API 키가 유효하지 않습니다. FSQ_API_KEY를 확인하세요.')
  }

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Foursquare API error ${res.status}: ${text.slice(0, 200)}`)
  }

  const data = (await res.json()) as FsqSearchResponse
  return data.results || []
}

// 이름 유사도 체크
function nameMatches(restaurantName: string, fsqName: string): boolean {
  const normalize = (s: string) =>
    s.toLowerCase().replace(/[^\w\s]/g, '').trim()

  const a = normalize(restaurantName)
  const b = normalize(fsqName)

  if (a.includes(b) || b.includes(a)) return true

  const aWords = new Set(a.split(/\s+/).filter(w => w.length > 2))
  const bWords = b.split(/\s+/).filter(w => w.length > 2)
  const commonCount = bWords.filter(w => aWords.has(w)).length
  return commonCount >= 2
}

// Foursquare rating은 0–10 스케일, 5점 환산 표시용
function formatFsqRating(rating: number): string {
  return `${rating.toFixed(1)}/10`
}

// popularity는 0–1 스케일, 퍼센트로 표시
function formatFsqPopularity(popularity: number): string {
  return `${Math.round(popularity * 100)}%`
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
  console.log(`\n[${lang}] ${cityId} — ${restaurants.length}개 레스토랑 Foursquare 보강 시작`)

  let enrichedCount = 0
  let apiCallCount = 0

  for (let i = 0; i < restaurants.length; i++) {
    const rest = restaurants[i]
    if (rest.fsq_rating || rest.fsq_id) {
      console.log(`  [${i + 1}/${restaurants.length}] ${rest.name} — FSQ 이미 있음, 스킵`)
      continue
    }
    console.log(`  [${i + 1}/${restaurants.length}] ${rest.name}`)

    // 이미 Foursquare 데이터 있으면 스킵
    if (rest.fsq_rating != null) {
      console.log(`    [SKIP] 이미 Foursquare 데이터 존재`)
      continue
    }

    let places: FsqPlace[] = []
    try {
      places = await searchFoursquare(rest.name, rest.lat, rest.lng)
      apiCallCount++
    } catch (err) {
      const msg = (err as Error).message
      console.log(`    [ERROR] Foursquare 검색 실패: ${msg}`)
      if (msg.includes('rate limit') || msg.includes('유효하지')) {
        // 치명적 오류 — 현재까지 저장 후 종료
        writeFileSync(filePath, JSON.stringify(cityData, null, 2), 'utf-8')
        console.log(`[SAVED] 현재까지 저장 완료 → ${filePath}`)
        process.exit(1)
      }
      await sleep(RATE_LIMIT_MS)
      continue
    }

    // 가장 가까운 + 이름 매칭 place 찾기
    let bestMatch: FsqPlace | null = null
    let bestDist = Infinity

    for (const place of places) {
      const placeLat = place.geocodes.main.latitude
      const placeLng = place.geocodes.main.longitude
      const dist = haversineDistance(rest.lat, rest.lng, placeLat, placeLng)

      if (dist <= 100 && dist < bestDist) {
        if (nameMatches(rest.name, place.name) || dist <= 30) {
          bestMatch = place
          bestDist = dist
        }
      }
    }

    if (bestMatch) {
      const placeLat = bestMatch.geocodes.main.latitude
      const placeLng = bestMatch.geocodes.main.longitude
      const actualDist = haversineDistance(rest.lat, rest.lng, placeLat, placeLng)

      console.log(
        `    [MATCH] "${bestMatch.name}" — 거리 ${Math.round(actualDist)}m` +
        (bestMatch.rating != null ? `, FSQ Rating: ${bestMatch.rating}` : '') +
        (bestMatch.popularity != null ? `, Popularity: ${formatFsqPopularity(bestMatch.popularity)}` : '')
      )

      if (bestMatch.rating != null) {
        rest.fsq_rating = bestMatch.rating
      }
      if (bestMatch.popularity != null) {
        rest.fsq_popularity = bestMatch.popularity
      }
      rest.fsq_id = bestMatch.fsq_id

      // signals에 Foursquare 시그널 append (기존 google 시그널 유지)
      const alreadyHasFsq = rest.signals.some(s => s.src === 'foursquare')
      if (!alreadyHasFsq) {
        const signalParts: string[] = []

        if (bestMatch.rating != null) {
          signalParts.push(`Foursquare ${formatFsqRating(bestMatch.rating)}`)
        }
        if (bestMatch.popularity != null) {
          signalParts.push(`popularity ${formatFsqPopularity(bestMatch.popularity)}`)
        }

        if (signalParts.length > 0) {
          rest.signals.push({
            src: 'foursquare',
            text: signalParts.join(' · '),
            time: '1d',
          })
        }
      }

      enrichedCount++
    } else {
      console.log(`    [NO MATCH] Foursquare에서 매칭 결과 없음`)
    }

    await sleep(RATE_LIMIT_MS)
  }

  // 같은 경로에 덮어쓰기
  writeFileSync(filePath, JSON.stringify(cityData, null, 2), 'utf-8')
  console.log(`\n[${lang}] ${cityId} 완료 — ${enrichedCount}/${restaurants.length}개 보강됨 (API 호출: ${apiCallCount}회) → ${filePath}`)
}

async function main() {
  console.log('HotMap Enrichment — Foursquare Places API')
  console.log(`실행 시각: ${new Date().toISOString()}`)
  console.log('[INFO] Foursquare 무료 100K 콜/월.')

  const langs: ('ko' | 'en')[] = langArg ? [langArg] : ['ko', 'en']

  let cities: string[]
  if (cityArg) {
    cities = [cityArg]
  } else {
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
  console.log(`대상 언어: ${langs.join(', ')}\n`)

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
