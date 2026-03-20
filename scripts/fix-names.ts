/**
 * 기존 JSON 데이터의 레스토랑 이름을 cleanName으로 정리
 * 실행: npx tsx scripts/fix-names.ts
 */

import { readFileSync, writeFileSync, readdirSync } from 'fs'
import { resolve } from 'path'

function cleanName(raw: string, lang: 'ko' | 'en' = 'ko'): string {
  let parts = raw.split(/\s*[|｜]\s*/)

  if (lang === 'ko') {
    const koPart = parts.find(p => /[가-힣]/.test(p))
    if (koPart) {
      let clean = koPart
        .replace(/[a-zA-Z]{3,}/g, '')
        .replace(/[\u3040-\u309F\u30A0-\u30FF]+/g, '')
        .replace(/[\u4E00-\u9FFF]+/g, '')
        .replace(/[\[\]()（）{}]/g, '')
        .replace(/[-–—]{2,}/g, '')
        .replace(/\s*[·•]\s*/g, ' ')
        .replace(/\s{2,}/g, ' ')
        .trim()
        .replace(/^[-\s]+|[-\s]+$/g, '')
      if (clean.length >= 2) return clean
      return koPart.trim()
    }
    return parts[0].trim()
  } else {
    const enPart = parts.find(p => /[a-zA-Z]{2,}/.test(p) && !/[가-힣]/.test(p))
    if (enPart) return enPart.replace(/[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]+/g, '').replace(/[\[\]()]/g, '').replace(/\s{2,}/g, ' ').trim()
    return parts[0].replace(/[\u3040-\u309F\u30A0-\u30FF]+/g, '').replace(/\s{2,}/g, ' ').trim()
  }
}

const dataDir = resolve(import.meta.dirname, '..', 'public', 'data')

let totalFixed = 0
for (const lang of ['ko', 'en'] as const) {
  const dir = resolve(dataDir, lang)
  const files = readdirSync(dir).filter(f => f.endsWith('.json'))

  for (const f of files) {
    const filePath = resolve(dir, f)
    const data = JSON.parse(readFileSync(filePath, 'utf8'))
    let changed = 0

    for (const r of data.restaurants) {
      const cleaned = cleanName(r.name, lang)
      if (cleaned !== r.name) {
        r.nameOriginal = r.name  // 원본 보존
        r.name = cleaned
        changed++
      }
    }

    if (changed > 0) {
      writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8')
      console.log(`[${lang}] ${f}: ${changed}개 이름 정리`)
      totalFixed += changed
    }
  }
}

console.log(`\n✅ 총 ${totalFixed}개 이름 정리 완료`)
