/**
 * 정리된 이름으로 AI Hot Brief 재생성
 * fix-names.ts 실행 후 사용
 * 실행: npx tsx scripts/regenerate-briefs.ts
 */

import { readFileSync, writeFileSync, readdirSync } from 'fs'
import { resolve } from 'path'

const dataDir = resolve(import.meta.dirname, '..', 'public', 'data')

function generateBrief(cityName: string, restaurants: any[], lang: 'ko' | 'en'): string[] {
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

  const highBuzz = restaurants.filter((r: any) => r.buzz >= 80)
  if (highBuzz.length > 0) {
    const areas = [...new Set(highBuzz.map((r: any) => r.area))].slice(0, 3)
    if (lang === 'ko') {
      briefs.push(`${cityName}의 핫존: ${areas.join(', ')} 일대. Buzz 80 이상 <strong>${highBuzz.length}곳</strong>.`)
    } else {
      briefs.push(`Hot zones in ${cityName}: ${areas.join(', ')}. <strong>${highBuzz.length}</strong> places with Buzz 80+.`)
    }
  }

  const categories = restaurants.reduce((acc: Record<string, number>, r: any) => {
    acc[r.cat] = (acc[r.cat] || 0) + 1
    return acc
  }, {})
  const topCat = Object.entries(categories).sort((a, b) => b[1] - a[1])[0]
  if (topCat) {
    if (lang === 'ko') {
      briefs.push(`${cityName} 인기 카테고리: <strong>${topCat[0]}</strong> (${topCat[1]}곳).`)
    } else {
      briefs.push(`Top category in ${cityName}: <strong>${topCat[0]}</strong> (${topCat[1]} places).`)
    }
  }

  return briefs.length > 0 ? briefs : [lang === 'ko' ? `${cityName} 데이터 준비 중.` : `Loading ${cityName} data.`]
}

let total = 0
for (const lang of ['ko', 'en'] as const) {
  const dir = resolve(dataDir, lang)
  const files = readdirSync(dir).filter(f => f.endsWith('.json'))

  for (const f of files) {
    const filePath = resolve(dir, f)
    const data = JSON.parse(readFileSync(filePath, 'utf8'))
    const cityName = lang === 'ko' ? data.nameKo : data.name
    data.brief = generateBrief(cityName, data.restaurants, lang)
    writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8')
    total++
  }
}

console.log(`✅ ${total}개 파일 Brief 재생성 완료`)
