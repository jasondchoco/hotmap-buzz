/**
 * 기존 JSON 데이터의 가격 표시를 도시별 통화로 수정
 * - price: ₩₩ → $$ 등 해당 통화 기호
 * - priceRange: 20000~80000 → ₩20,000~₩80,000 등 통화+천단위
 * 실행: npx tsx scripts/fix-prices.ts
 */

import { readFileSync, writeFileSync, readdirSync } from 'fs'
import { resolve } from 'path'

const CITY_CURRENCY: Record<string, { code: string; symbol: string; locale: string }> = {
  // Korea
  seoul: { code: 'KRW', symbol: '₩', locale: 'ko-KR' },
  jeju: { code: 'KRW', symbol: '₩', locale: 'ko-KR' },
  busan: { code: 'KRW', symbol: '₩', locale: 'ko-KR' },
  // Japan
  tokyo: { code: 'JPY', symbol: '¥', locale: 'ja-JP' },
  osaka: { code: 'JPY', symbol: '¥', locale: 'ja-JP' },
  kyoto: { code: 'JPY', symbol: '¥', locale: 'ja-JP' },
  fukuoka: { code: 'JPY', symbol: '¥', locale: 'ja-JP' },
  sapporo: { code: 'JPY', symbol: '¥', locale: 'ja-JP' },
  // Southeast Asia
  bangkok: { code: 'THB', symbol: '฿', locale: 'th-TH' },
  chiangmai: { code: 'THB', symbol: '฿', locale: 'th-TH' },
  singapore: { code: 'SGD', symbol: 'S$', locale: 'en-SG' },
  hanoi: { code: 'VND', symbol: '₫', locale: 'vi-VN' },
  hochiminh: { code: 'VND', symbol: '₫', locale: 'vi-VN' },
  danang: { code: 'VND', symbol: '₫', locale: 'vi-VN' },
  kualalumpur: { code: 'MYR', symbol: 'RM', locale: 'ms-MY' },
  penang: { code: 'MYR', symbol: 'RM', locale: 'ms-MY' },
  manila: { code: 'PHP', symbol: '₱', locale: 'fil-PH' },
  cebu: { code: 'PHP', symbol: '₱', locale: 'fil-PH' },
  bali: { code: 'IDR', symbol: 'Rp', locale: 'id-ID' },
  jakarta: { code: 'IDR', symbol: 'Rp', locale: 'id-ID' },
  phnom_penh: { code: 'USD', symbol: '$', locale: 'en-US' },
  siem_reap: { code: 'USD', symbol: '$', locale: 'en-US' },
  yangon: { code: 'MMK', symbol: 'K', locale: 'my-MM' },
  // East Asia
  taipei: { code: 'TWD', symbol: 'NT$', locale: 'zh-TW' },
  hongkong: { code: 'HKD', symbol: 'HK$', locale: 'zh-HK' },
  macau: { code: 'MOP', symbol: 'MOP$', locale: 'zh-MO' },
  shanghai: { code: 'CNY', symbol: '¥', locale: 'zh-CN' },
  beijing: { code: 'CNY', symbol: '¥', locale: 'zh-CN' },
  guangzhou: { code: 'CNY', symbol: '¥', locale: 'zh-CN' },
  chengdu: { code: 'CNY', symbol: '¥', locale: 'zh-CN' },
  // South Asia
  mumbai: { code: 'INR', symbol: '₹', locale: 'hi-IN' },
  delhi: { code: 'INR', symbol: '₹', locale: 'hi-IN' },
  kathmandu: { code: 'NPR', symbol: 'Rs', locale: 'ne-NP' },
  colombo: { code: 'LKR', symbol: 'Rs', locale: 'si-LK' },
  // Middle East
  dubai: { code: 'AED', symbol: 'AED', locale: 'ar-AE' },
  istanbul: { code: 'TRY', symbol: '₺', locale: 'tr-TR' },
  tel_aviv: { code: 'ILS', symbol: '₪', locale: 'he-IL' },
  // Europe
  london: { code: 'GBP', symbol: '£', locale: 'en-GB' },
  paris: { code: 'EUR', symbol: '€', locale: 'fr-FR' },
  barcelona: { code: 'EUR', symbol: '€', locale: 'es-ES' },
  rome: { code: 'EUR', symbol: '€', locale: 'it-IT' },
  amsterdam: { code: 'EUR', symbol: '€', locale: 'nl-NL' },
  berlin: { code: 'EUR', symbol: '€', locale: 'de-DE' },
  lisbon: { code: 'EUR', symbol: '€', locale: 'pt-PT' },
  prague: { code: 'CZK', symbol: 'Kč', locale: 'cs-CZ' },
  vienna: { code: 'EUR', symbol: '€', locale: 'de-AT' },
  copenhagen: { code: 'DKK', symbol: 'kr', locale: 'da-DK' },
  athens: { code: 'EUR', symbol: '€', locale: 'el-GR' },
  zurich: { code: 'CHF', symbol: 'CHF', locale: 'de-CH' },
  milan: { code: 'EUR', symbol: '€', locale: 'it-IT' },
  madrid: { code: 'EUR', symbol: '€', locale: 'es-ES' },
  budapest: { code: 'HUF', symbol: 'Ft', locale: 'hu-HU' },
  // Americas
  newyork: { code: 'USD', symbol: '$', locale: 'en-US' },
  losangeles: { code: 'USD', symbol: '$', locale: 'en-US' },
  sanfrancisco: { code: 'USD', symbol: '$', locale: 'en-US' },
  mexicocity: { code: 'MXN', symbol: 'MX$', locale: 'es-MX' },
  lima: { code: 'PEN', symbol: 'S/', locale: 'es-PE' },
  buenosaires: { code: 'ARS', symbol: 'AR$', locale: 'es-AR' },
  saopaulo: { code: 'BRL', symbol: 'R$', locale: 'pt-BR' },
  // Oceania
  sydney: { code: 'AUD', symbol: 'A$', locale: 'en-AU' },
  melbourne: { code: 'AUD', symbol: 'A$', locale: 'en-AU' },
  auckland: { code: 'NZD', symbol: 'NZ$', locale: 'en-NZ' },
  // Africa
  capetown: { code: 'ZAR', symbol: 'R', locale: 'en-ZA' },
  marrakech: { code: 'MAD', symbol: 'MAD', locale: 'ar-MA' },
  cairo: { code: 'EGP', symbol: 'E£', locale: 'ar-EG' },
}

function formatPrice(num: number, symbol: string): string {
  return `${symbol}${num.toLocaleString('en-US')}`
}

const dataDir = resolve(import.meta.dirname, '..', 'public', 'data')
let totalFixed = 0

for (const lang of ['ko', 'en']) {
  const dir = resolve(dataDir, lang)
  const files = readdirSync(dir).filter(f => f.endsWith('.json'))

  for (const f of files) {
    const cityId = f.replace('.json', '')
    const currency = CITY_CURRENCY[cityId]
    if (!currency) {
      console.log(`⚠️ ${cityId}: 통화 매핑 없음, 스킵`)
      continue
    }

    const filePath = resolve(dir, f)
    const data = JSON.parse(readFileSync(filePath, 'utf8'))
    let changed = 0

    for (const r of data.restaurants) {
      // price를 통화기호 + 레벨 숫자로 변환: ₩₩ → "₩ 2", AR$AR$ → "AR$ 2"
      if (r.price) {
        const wonCount = (r.price.match(/₩/g) || []).length
        if (wonCount > 0) {
          r.priceLevel = wonCount
          r.price = currency.symbol
          changed++
        } else if (!r.priceLevel) {
          // 이미 변환된 경우: 기호 반복 횟수 계산
          const symbolLen = currency.symbol.length
          const repeatCount = r.price.length / symbolLen
          if (repeatCount > 1 && r.price === currency.symbol.repeat(repeatCount)) {
            r.priceLevel = repeatCount
            r.price = currency.symbol
            changed++
          }
        }
      }

      // priceRange에 통화 기호 + 천단위 추가
      if (r.priceRange && !r.priceRange.includes(currency.symbol)) {
        const parts = r.priceRange.split('~').map((s: string) => s.trim())
        if (parts.length === 2) {
          const start = parseInt(parts[0])
          const end = parseInt(parts[1])
          if (!isNaN(start) && !isNaN(end)) {
            r.priceRange = `${formatPrice(start, currency.symbol)}~${formatPrice(end, currency.symbol)}`
            changed++
          }
        }
      }

      // currency 코드 저장
      if (!r.currency) {
        r.currency = currency.code
      }
    }

    if (changed > 0) {
      writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8')
      console.log(`[${lang}] ${cityId}: ${changed}개 가격 수정 (${currency.symbol})`)
      totalFixed += changed
    }
  }
}

console.log(`\n✅ 총 ${totalFixed}개 가격 수정 완료`)
