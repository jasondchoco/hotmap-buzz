/**
 * HotMap Buzz Score Recalculator v2
 *
 * 문제: 기존 알고리즘은 Google rating에 과도하게 의존하여
 * 한국의 높은 별점 문화로 인해 서울이 부당하게 1위가 됨.
 *
 * 해결: 도시 내 percentile 정규화 + 글로벌 보정으로
 * 도시 간 공정 비교가 가능한 Buzz Score를 계산.
 *
 * 알고리즘:
 *   BuzzScore = CityNormalized(70%) + GlobalAdjustment(30%)
 *
 *   CityNormalized = ratingPercentile * 0.4 + reviewPercentile * 0.6
 *     -> 같은 도시 내에서의 상대적 위치 (rating inflation 자동 상쇄)
 *
 *   GlobalAdjustment = globalReviewPercentile * 0.6 + adjustedRating * 0.4
 *     -> 도시 간 비교를 위한 절대적 인기도 보정
 *
 * 실행: npx tsx scripts/recalculate-buzz.ts
 *       npx tsx scripts/recalculate-buzz.ts --lang=ko
 *       npx tsx scripts/recalculate-buzz.ts --city=seoul --lang=ko
 */

import { readFileSync, writeFileSync, readdirSync } from 'fs'
import { resolve } from 'path'

const dataDir = resolve(import.meta.dirname, '..', 'public', 'data')

// ── 유틸리티 ──

/** 리뷰 수 문자열("1.2K", "500")을 숫자로 변환 */
function parseReviewCount(reviews: string | number | undefined): number {
  if (reviews === undefined || reviews === 'N/A') return 0
  const s = String(reviews)
  if (s.includes('K')) return parseFloat(s.replace('K', '')) * 1000
  return parseFloat(s) || 0
}

/** 배열 내에서 값의 percentile(0-100)을 계산. 동률은 평균 순위 사용. */
function percentileOf(value: number, sorted: number[]): number {
  if (sorted.length <= 1) return 50
  // 자신보다 작은 값의 비율
  const below = sorted.filter(v => v < value).length
  const equal = sorted.filter(v => v === value).length
  // 평균 순위 방식: (below + (below + equal - 1)) / 2
  const rank = (below + (below + equal - 1)) / 2
  return (rank / (sorted.length - 1)) * 100
}

// ── 데이터 구조 ──

interface ParsedRestaurant {
  index: number
  rating: number
  reviewCount: number
  hasYelp: boolean
  hasFsq: boolean
  osmFieldCount: number
  raw: any
}

interface CityData {
  id: string
  restaurants: ParsedRestaurant[]
  ratingsSorted: number[]
  reviewsSorted: number[]
}

// ── 1단계: 모든 도시 데이터 로드 ──

function loadCityData(data: any, cityFile: string): CityData | null {
  if (!data.restaurants?.length) return null

  const restaurants: ParsedRestaurant[] = data.restaurants.map((r: any, i: number) => {
    const osmFields = ['cuisine', 'wheelchair', 'outdoor_seating', 'internet_access']
    return {
      index: i,
      rating: parseFloat(r.rating) || 0,
      reviewCount: parseReviewCount(r.reviews),
      hasYelp: !!(r.yelp_rating && r.yelp_review_count),
      hasFsq: !!(r.fsq_rating || r.fsq_popularity),
      osmFieldCount: osmFields.filter(f => r[f]).length,
      raw: r,
    }
  })

  const ratingsSorted = restaurants.map(r => r.rating).filter(r => r > 0).sort((a, b) => a - b)
  const reviewsSorted = restaurants.map(r => r.reviewCount).filter(r => r > 0).sort((a, b) => a - b)

  return {
    id: data.id || cityFile.split('/').pop()?.replace('.json', '') || 'unknown',
    restaurants,
    ratingsSorted,
    reviewsSorted,
  }
}

// ── 2단계: 글로벌 통계 계산 ──

interface GlobalStats {
  allReviewsSorted: number[]
  allRatingsSorted: number[]
  /** 도시별 평균 rating — 글로벌 평균과의 차이로 보정 계수 산출 */
  globalAvgRating: number
  cityAvgRatings: Map<string, number>
}

function computeGlobalStats(cities: CityData[]): GlobalStats {
  const allReviews: number[] = []
  const allRatings: number[] = []
  const cityAvgRatings = new Map<string, number>()

  for (const city of cities) {
    const ratings = city.restaurants.map(r => r.rating).filter(r => r > 0)
    const reviews = city.restaurants.map(r => r.reviewCount).filter(r => r > 0)
    allReviews.push(...reviews)
    allRatings.push(...ratings)

    if (ratings.length > 0) {
      cityAvgRatings.set(city.id, ratings.reduce((a, b) => a + b, 0) / ratings.length)
    }
  }

  allReviews.sort((a, b) => a - b)
  allRatings.sort((a, b) => a - b)

  const globalAvgRating = allRatings.length > 0
    ? allRatings.reduce((a, b) => a + b, 0) / allRatings.length
    : 4.3

  return { allReviewsSorted: allReviews, allRatingsSorted: allRatings, globalAvgRating, cityAvgRatings }
}

// ── 3단계: Buzz Score 계산 ──

function calculateBuzz(
  r: ParsedRestaurant,
  city: CityData,
  global: GlobalStats,
): number {
  if (r.rating === 0 || r.reviewCount === 0) return 45

  // --- City-normalized score (70%) ---
  // 도시 내에서의 상대적 위치. rating inflation이 자동 상쇄됨.
  const cityRatingPct = percentileOf(r.rating, city.ratingsSorted)
  const cityReviewPct = percentileOf(r.reviewCount, city.reviewsSorted)

  // 리뷰 수에 더 높은 가중치: 리뷰 수가 실제 방문자 수를 더 잘 반영
  const cityScore = cityRatingPct * 0.4 + cityReviewPct * 0.6

  // --- Global adjustment (30%) ---
  // 도시 간 비교를 위한 절대적 인기도.

  // (a) 글로벌 리뷰 수 percentile: 전 세계 맛집 대비 리뷰 수 위치
  const globalReviewPct = percentileOf(r.reviewCount, global.allReviewsSorted)

  // (b) 보정된 rating: 도시 평균 rating을 글로벌 평균으로 정규화
  //     서울 평균 4.78 → 글로벌 평균 4.43이면, 서울 4.8은 4.8 - (4.78 - 4.43) = 4.45로 보정
  const cityAvg = global.cityAvgRatings.get(city.id) || global.globalAvgRating
  const ratingBias = cityAvg - global.globalAvgRating
  const adjustedRating = r.rating - ratingBias
  // rating을 0-100 스케일로 변환 (3.0=0, 5.0=100)
  const ratingNorm = Math.min(100, Math.max(0, (adjustedRating - 3.0) * 50))

  const globalScore = globalReviewPct * 0.6 + ratingNorm * 0.4

  // --- Multi-source bonus (최대 +5) ---
  // 여러 소스에서 확인된 맛집은 신뢰도 보너스
  let multiSourceBonus = 0
  if (r.hasYelp) multiSourceBonus += 2
  if (r.hasFsq) multiSourceBonus += 2
  if (r.osmFieldCount >= 2) multiSourceBonus += 1

  // --- 최종 합산 ---
  const rawScore = cityScore * 0.70 + globalScore * 0.30 + multiSourceBonus

  // rawScore는 0-100 percentile 기반이라 50 중심에 몰림.
  // UX상 의미있는 분포를 위해 40-95 범위로 리스케일.
  // rawScore 0 -> 40, rawScore 100 -> 95
  const scaled = 40 + (rawScore / 100) * 55

  return Math.min(99, Math.max(35, Math.round(scaled)))
}

// ── 4단계: 시그널 재생성 ──

function regenerateSignals(r: any, lang: string): void {
  const signals: { src: string; text: string; time: string }[] = []
  const rc = r.reviews || '0'

  if (r.rating && r.rating !== 'N/A') {
    signals.push({
      src: 'google',
      text: lang === 'ko'
        ? `평점 ${r.rating} · 리뷰 ${rc}건`
        : `Rating ${r.rating} · ${rc} reviews`,
      time: '1d',
    })
  }

  if (r.buzz >= 90) {
    signals.push({
      src: 'google',
      text: lang === 'ko' ? '인기 급상승 — 최근 검색량 상위' : 'Trending — Top search volume',
      time: '6h',
    })
  }
  if (r.buzz >= 80 && parseReviewCount(r.reviews) > 500) {
    signals.push({
      src: 'google',
      text: lang === 'ko'
        ? `꾸준한 인기 — 리뷰 ${rc}건 돌파`
        : `Consistently popular — ${rc} reviews`,
      time: '12h',
    })
  }
  if (r.buzz >= 70 && parseFloat(r.rating) >= 4.3) {
    signals.push({
      src: 'google',
      text: lang === 'ko'
        ? `높은 평점 유지 — ${r.rating}점`
        : `High rating maintained — ${r.rating}`,
      time: '1d',
    })
  }

  r.signals = signals
}

// ── 메인 실행 ──

const argLang = process.argv.find(a => a.startsWith('--lang='))?.split('=')[1]
const argCity = process.argv.find(a => a.startsWith('--city='))?.split('=')[1]
const dryRun = process.argv.includes('--dry-run')
const langs = argLang ? [argLang] : ['ko', 'en']

console.log('Buzz Score v2 recalculation')
if (dryRun) console.log('  (dry-run mode — no files will be written)\n')
else console.log('')

for (const lang of langs) {
  console.log(`=== ${lang.toUpperCase()} ===`)
  const dir = resolve(dataDir, lang)
  const files = argCity
    ? [`${argCity}.json`]
    : readdirSync(dir).filter(f => f.endsWith('.json'))

  // 1단계: 모든 도시 로드
  const cityEntries: { file: string; data: CityData; rawData: any }[] = []
  for (const f of files) {
    const filePath = resolve(dir, f)
    const rawData = JSON.parse(readFileSync(filePath, 'utf8'))
    const cityData = loadCityData(rawData, filePath)
    if (cityData) {
      cityEntries.push({ file: filePath, data: cityData, rawData })
    }
  }

  // 2단계: 글로벌 통계
  const global = computeGlobalStats(cityEntries.map(e => e.data))
  console.log(`  Global avg rating: ${global.globalAvgRating.toFixed(2)}`)
  for (const [id, avg] of global.cityAvgRatings) {
    const bias = (avg - global.globalAvgRating).toFixed(2)
    console.log(`    ${id}: avg rating ${avg.toFixed(2)} (bias ${bias >= '0' ? '+' : ''}${bias})`)
  }

  // 3단계: 각 도시 재계산
  for (const entry of cityEntries) {
    let changed = 0
    const oldBuzzes: number[] = []
    const newBuzzes: number[] = []

    for (const pr of entry.data.restaurants) {
      const oldBuzz = pr.raw.buzz
      const newBuzz = calculateBuzz(pr, entry.data, global)
      oldBuzzes.push(oldBuzz)
      newBuzzes.push(newBuzz)

      if (oldBuzz !== newBuzz) changed++
      pr.raw.buzz = newBuzz

      // 시그널도 새 buzz 기준으로 재생성
      regenerateSignals(pr.raw, lang)
    }

    // buzz 기준 재정렬
    entry.rawData.restaurants.sort((a: any, b: any) => b.buzz - a.buzz)

    const avgOld = oldBuzzes.reduce((a, b) => a + b, 0) / oldBuzzes.length
    const avgNew = newBuzzes.reduce((a, b) => a + b, 0) / newBuzzes.length
    const maxNew = Math.max(...newBuzzes)
    const minNew = Math.min(...newBuzzes)

    console.log(
      `  ${entry.data.id}: ${changed}/${entry.data.restaurants.length} changed` +
      ` | avg ${avgOld.toFixed(0)} -> ${avgNew.toFixed(0)}` +
      ` | range ${minNew}-${maxNew}`
    )

    if (!dryRun) {
      writeFileSync(entry.file, JSON.stringify(entry.rawData, null, 2), 'utf8')
    }
  }
}

console.log('\nRecalculation complete')
