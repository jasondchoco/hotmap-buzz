import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { CITIES, REGIONS, type CityMeta } from './cities'
import { getBuzzClass, getBuzzColor } from './scoring'
import { initLang, getLang, setLang, t, type Lang } from './i18n'
import type { CityData, Restaurant } from './types'
import { inject } from '@vercel/analytics'

// Initialize Vercel Analytics
inject()

// === WORLD VIEW ===
const WORLD_VIEW: CityMeta = {
  id: 'world', name: 'World', nameKo: '전세계', lat: 37.5, lng: 127, zoom: 1, region: 'World'
}

// === STATE ===
let currentCity: CityMeta = WORLD_VIEW
let cityData: CityData | null = null
let activeCategories: Set<string> = new Set()
let map: maplibregl.Map
const markers: maplibregl.Marker[] = []
let activePopup: maplibregl.Popup | null = null
let worldMarkerEls = new Map<string, HTMLElement[]>()

// === MAP INIT ===
function initMap() {
  map = new maplibregl.Map({
    container: 'map',
    style: {
      version: 8,
      sources: {
        carto: {
          type: 'raster',
          tiles: ['https://a.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}@2x.png'],
          tileSize: 256,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
        },
      },
      layers: [{ id: 'carto', type: 'raster', source: 'carto' }],
    },
    center: [currentCity.lng, currentCity.lat],
    zoom: currentCity.zoom,
    renderWorldCopies: true,
    attributionControl: false,
  })
  map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right')
}

// === CITY SELECT ===
function initCitySelect() {
  const container = document.getElementById('citySelect')!
  const select = document.createElement('select')
  function populateOptions() {
    select.innerHTML = ''
    const isKo = getLang() === 'ko'
    // World option
    const worldOpt = document.createElement('option')
    worldOpt.value = 'world'
    worldOpt.textContent = isKo ? '🌍 전세계 World' : '🌍 World'
    if (currentCity.id === 'world') worldOpt.selected = true
    select.appendChild(worldOpt)

    REGIONS.forEach((region) => {
      const group = document.createElement('optgroup')
      group.label = region
      CITIES.filter(c => c.region === region).forEach((c) => {
        const opt = document.createElement('option')
        opt.value = c.id
        opt.textContent = isKo ? `${c.nameKo} ${c.name}` : c.name
        if (c.id === currentCity.id) opt.selected = true
        group.appendChild(opt)
      })
      select.appendChild(group)
    })
  }
  populateOptions()
  const observer = new MutationObserver(() => populateOptions())
  observer.observe(document.getElementById('langToggle')!, { childList: true })
  select.addEventListener('change', () => {
    if (select.value === 'world') {
      switchToWorld()
    } else {
      const city = CITIES.find((c) => c.id === select.value)
      if (city) switchCity(city)
    }
  })
  container.appendChild(select)
}

// === RESPONSIVE PADDING ===
function isMobile() { return window.innerWidth <= 768 }
function getFitPadding() {
  if (isMobile()) {
    // bottom sheet = 35vh, hot brief ~36px above it
    const bottomSheet = window.innerHeight * 0.35 + 44
    return { top: 60, bottom: bottomSheet, left: 20, right: 20 }
  }
  return { top: 60, bottom: 80, left: 360, right: 30 }
}

// === FIT MAP TO RESTAURANTS ===
function fitToRestaurants(restaurants: Restaurant[]) {
  if (restaurants.length === 0) return
  const bounds = new maplibregl.LngLatBounds()
  for (const r of restaurants) {
    bounds.extend([r.lng, r.lat])
  }
  map.fitBounds(bounds, { padding: getFitPadding(), duration: 1200 })
}

// === ZOOM TO RESTAURANT (offset for detail card) ===
function zoomToRestaurant(r: Restaurant) {
  const pad = isMobile()
    ? { top: 60, bottom: window.innerHeight * 0.35 + 44, left: 20, right: 20 }
    : { top: 60, bottom: 80, left: 360, right: 340 }
  map.flyTo({
    center: [r.lng, r.lat],
    zoom: 18,
    duration: 800,
    padding: pad,
  })

  // Show tooltip on the marker
  if (activePopup) activePopup.remove()
  const openStatus = r.openNow === true ? '영업중' : r.openNow === false ? '마감' : ''
  const popup = new maplibregl.Popup({
    offset: 20,
    closeButton: false,
    closeOnClick: true,
    className: 'hotmap-popup',
  }).setHTML(`
    <div class="marker-tooltip">
      <div class="tooltip-name">${r.name}</div>
      <div class="tooltip-meta">⭐ ${r.rating} · ${r.cat}${openStatus ? ` · ${openStatus}` : ''}</div>
    </div>
  `).setLngLat([r.lng, r.lat]).addTo(map)
  activePopup = popup
}

// === LOAD CITY DATA ===
type LoadResult = { ok: true; data: CityData } | { ok: false; reason: 'notfound' | 'network' }

async function loadCityData(cityId: string): Promise<LoadResult> {
  try {
    const lang = getLang()
    const res = await fetch(`/data/${lang}/${cityId}.json`)
    if (res.status === 404) return { ok: false, reason: 'notfound' }
    if (!res.ok) return { ok: false, reason: 'network' }
    return { ok: true, data: await res.json() }
  } catch {
    return { ok: false, reason: 'network' }
  }
}

function switchToWorld() {
  currentCity = WORLD_VIEW
  closeDetail()
  cityData = null
  clearMarkers()

  // Show all city markers on world map (with buzz color from ranking data)
  const isKo = getLang() === 'ko'
  worldMarkerEls = new Map<string, HTMLElement[]>()

  CITIES.forEach((c) => {
    const positions: [number, number][] = [[c.lng, c.lat]]
    // 음수 경도 도시는 +360 위치에도 복제 마커 배치 (아메리카 대륙 우측 표시)
    if (c.lng < 0) positions.push([c.lng + 360, c.lat])

    const elements: HTMLElement[] = []
    for (const [lng, lat] of positions) {
      const el = document.createElement('div')
      el.className = 'hotmap-marker world-marker'
      el.innerHTML = `
        <div class="buzz-high">
          <div class="marker-pulse" style="background:var(--accent2)"></div>
          <div class="marker-dot" style="width:16px;height:16px"></div>
        </div>
        <div class="marker-label" style="color:var(--text);font-size:10px;background:rgba(10,14,20,.9);padding:2px 6px">${isKo ? c.nameKo : c.name}</div>
      `
      el.addEventListener('click', () => switchCity(c))

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([lng, lat])
        .addTo(map)
      markers.push(marker)
      elements.push(el)
    }
    worldMarkerEls.set(c.id, elements)
  })

  map.flyTo({ center: [WORLD_VIEW.lng, WORLD_VIEW.lat], zoom: WORLD_VIEW.zoom, duration: 1200 })
  // Load city rankings from data
  loadWorldRanking()
  document.getElementById('signalCount')!.textContent = String(CITIES.length)
  document.getElementById('totalSignals')!.textContent = String(CITIES.length)
  document.getElementById('hotZones')!.textContent = String(CITIES.length)
  document.getElementById('catFilters')!.innerHTML = ''
  document.getElementById('briefCity')!.textContent = getLang() === 'ko' ? '전세계' : 'World'
  document.getElementById('currentCity')!.textContent = getLang() === 'ko' ? '전세계' : 'World'
  document.getElementById('briefText')!.textContent = getLang() === 'ko'
    ? `${CITIES.length}개 도시의 맛집 데이터를 모니터링 중입니다. 도시를 선택하세요.`
    : `Monitoring restaurant data across ${CITIES.length} cities. Select a city to explore.`
  updateTimestamp()
}

async function loadWorldRanking() {
  const feed = document.getElementById('signalFeed')!
  feed.innerHTML = '<div style="padding:12px;color:var(--text3);font-size:11px;text-align:center">Loading rankings...</div>'
  const lang = getLang()
  const isKo = lang === 'ko'

  const cityScores: { city: CityMeta; avgBuzz: number; topName: string; count: number }[] = []

  // Load top restaurants per city (parallel, max 10 concurrent)
  const results = await Promise.allSettled(
    CITIES.map(async (c) => {
      try {
        const res = await fetch(`/data/${lang}/${c.id}.json`)
        if (!res.ok) return null
        const data = await res.json()
        if (!data.restaurants?.length) return null
        const avg = Math.round(data.restaurants.reduce((s: number, r: any) => s + r.buzz, 0) / data.restaurants.length)
        return { city: c, avgBuzz: avg, topName: data.restaurants[0].name, count: data.restaurants.length }
      } catch { return null }
    })
  )

  results.forEach(r => {
    if (r.status === 'fulfilled' && r.value) cityScores.push(r.value)
  })

  cityScores.sort((a, b) => b.avgBuzz - a.avgBuzz)

  // Rescale city averages to 40-95 range for meaningful color differentiation
  const maxAvg = Math.max(...cityScores.map(c => c.avgBuzz))
  const minAvg = Math.min(...cityScores.map(c => c.avgBuzz))
  const range = maxAvg - minAvg || 1
  cityScores.forEach(cs => {
    cs.avgBuzz = Math.round(40 + ((cs.avgBuzz - minAvg) / range) * 55)
  })

  // Update world markers with actual buzz colors (including duplicates for Americas)
  cityScores.forEach((cs) => {
    const color = getBuzzColor(cs.avgBuzz)
    const bc = getBuzzClass(cs.avgBuzz)
    const elements = worldMarkerEls.get(cs.city.id) || []
    for (const el of elements) {
      const wrapper = el.querySelector('.buzz-high, .buzz-critical, .buzz-medium, .buzz-low')
      if (wrapper) wrapper.className = bc
      const dot = el.querySelector('.marker-dot') as HTMLElement
      const pulse = el.querySelector('.marker-pulse') as HTMLElement
      if (dot) { dot.style.background = color; dot.style.boxShadow = `0 0 16px 4px ${color}` }
      if (pulse) pulse.style.background = color
      const label = el.querySelector('.marker-label') as HTMLElement
      if (label) label.style.color = color
    }
  })

  feed.innerHTML = ''
  cityScores.forEach((cs, i) => {
    const color = getBuzzColor(cs.avgBuzz)
    const div = document.createElement('div')
    div.className = 'signal-item'
    div.innerHTML = `
      <div class="signal-meta">
        <span class="world-rank" style="color:${color}">#${i + 1}</span>
        <span class="signal-time">${cs.count} places</span>
      </div>
      <div class="signal-name">${isKo ? cs.city.nameKo : cs.city.name}</div>
      <div class="signal-desc">${isKo ? '인기 1위' : 'Top'}: ${cs.topName}</div>
      <div class="signal-buzz">
        <div class="buzz-bar"><div class="buzz-fill" style="width:${cs.avgBuzz}%;background:${color}"></div></div>
        <span class="buzz-score" style="color:${color}">${cs.avgBuzz}</span>
      </div>
    `
    div.addEventListener('click', () => switchCity(cs.city))
    feed.appendChild(div)
  })
}

async function switchCity(city: CityMeta) {
  currentCity = city
  closeDetail()

  const result = await loadCityData(city.id)
  if (result.ok) {
    cityData = result.data
    activeCategories = new Set(result.data.restaurants.map((r) => r.cat))
    fitToRestaurants(result.data.restaurants)
    renderAll()
  } else {
    map.flyTo({ center: [city.lng, city.lat], zoom: city.zoom, duration: 1200 })
    cityData = null
    clearMarkers()
    const msg = result.reason === 'network' ? t('networkError') : t('comingSoon')
    document.getElementById('signalFeed')!.innerHTML =
      `<div class="empty-state"><div style="font-size:24px;margin-bottom:8px">${result.reason === 'network' ? '⚠️' : '🌏'}</div><div>${msg}</div></div>`
    document.getElementById('signalCount')!.textContent = '0'
    document.getElementById('totalSignals')!.textContent = '0'
    document.getElementById('hotZones')!.textContent = '0'
    document.getElementById('catFilters')!.innerHTML = ''
    document.getElementById('briefText')!.textContent = t('preparing')
  }

  document.getElementById('briefCity')!.textContent = getLang() === 'ko' ? city.nameKo : city.name
  document.getElementById('currentCity')!.textContent = getLang() === 'ko' ? city.nameKo : city.name
  // Sync dropdown select
  const select = document.querySelector('.city-select select') as HTMLSelectElement
  if (select) select.value = city.id
  updateTimestamp()
}

// === RENDER ===
function renderAll() {
  if (!cityData) return
  renderMarkers()
  renderCategoryFilters()
  renderSignals()
  renderBrief()
  updateStats()
  updateTimestamp()
}

// === MARKERS ===
function clearMarkers() {
  markers.forEach((m) => m.remove())
  markers.length = 0
  if (activePopup) {
    activePopup.remove()
    activePopup = null
  }
}

function renderMarkers() {
  clearMarkers()
  if (!cityData) return

  cityData.restaurants.forEach((r) => {
    if (!activeCategories.has(r.cat)) return

    const bc = getBuzzClass(r.buzz)
    const color = getBuzzColor(r.buzz)

    const el = document.createElement('div')
    el.className = 'hotmap-marker'
    const trendIcon = r.buzzChange != null && r.buzzChange > 0 ? '↑' : r.buzzChange != null && r.buzzChange < 0 ? '↓' : ''
    const newBadge = r.isNew ? '<span class="marker-new">NEW</span>' : ''
    el.innerHTML = `
      <div class="${bc}">
        <div class="marker-pulse" style="background:${color}"></div>
        <div class="marker-dot"></div>
      </div>
      <div class="marker-label" style="color:${color}">${r.buzz}${trendIcon}</div>
      ${newBadge}
    `

    // Hover tooltip
    const openStatus = r.openNow === true ? t('openNow') : r.openNow === false ? t('closed') : ''
    const tooltipHtml = `
      <div class="marker-tooltip">
        <div class="tooltip-name">${r.name}</div>
        <div class="tooltip-meta">⭐ ${r.rating} · ${r.cat}${openStatus ? ` · ${openStatus}` : ''}</div>
      </div>
    `
    const popup = new maplibregl.Popup({
      offset: 20,
      closeButton: false,
      closeOnClick: false,
      className: 'hotmap-popup',
    }).setHTML(tooltipHtml)

    el.addEventListener('mouseenter', () => {
      if (activePopup) activePopup.remove()
      popup.setLngLat([r.lng, r.lat]).addTo(map)
      activePopup = popup
    })
    el.addEventListener('mouseleave', () => {
      popup.remove()
      if (activePopup === popup) activePopup = null
    })

    // Click
    el.addEventListener('click', () => {
      popup.remove()
      showDetail(r)
      zoomToRestaurant(r)
    })

    const marker = new maplibregl.Marker({ element: el })
      .setLngLat([r.lng, r.lat])
      .addTo(map)
    markers.push(marker)
  })
}

// === CATEGORY FILTERS ===
function renderCategoryFilters() {
  const el = document.getElementById('catFilters')!
  el.innerHTML = ''
  if (!cityData) return

  const categories = [...new Set(cityData.restaurants.map((r) => r.cat))]

  // ALL toggle button
  const allBtn = document.createElement('button')
  allBtn.className = 'cat-btn cat-btn-all active'
  allBtn.textContent = 'ALL'
  allBtn.addEventListener('click', () => {
    const allActive = activeCategories.size === categories.length
    if (allActive) {
      activeCategories.clear()
    } else {
      categories.forEach(c => activeCategories.add(c))
    }
    el.querySelectorAll('.cat-btn:not(.cat-btn-all)').forEach(b => {
      b.classList.toggle('active', !allActive)
    })
    allBtn.classList.toggle('active', !allActive)
    renderMarkers()
    renderSignals()
    updateStats()
  })
  el.appendChild(allBtn)

  categories.forEach((cat) => {
    const btn = document.createElement('button')
    btn.className = `cat-btn${activeCategories.has(cat) ? ' active' : ''}`
    btn.textContent = cat
    btn.addEventListener('click', () => {
      if (activeCategories.has(cat)) {
        activeCategories.delete(cat)
        btn.classList.remove('active')
      } else {
        activeCategories.add(cat)
        btn.classList.add('active')
      }
      // Update ALL button state
      allBtn.classList.toggle('active', activeCategories.size === categories.length)
      renderMarkers()
      renderSignals()
      updateStats()
    })
    el.appendChild(btn)
  })
}

// === SHORT DESCRIPTION (summary > review > area) ===
function getShortDesc(r: Restaurant): string {
  const isKo = getLang() === 'ko'
  if (r.summary) return r.summary.slice(0, 60) + (r.summary.length > 60 ? '...' : '')
  if (r.reviewHighlights?.length) {
    // 현재 언어에 맞는 리뷰 찾기 (ko면 한글 포함, en이면 영어 포함)
    const match = r.reviewHighlights.find(rv =>
      isKo ? /[가-힣]/.test(rv.text) : /[a-zA-Z]{3,}/.test(rv.text)
    ) || r.reviewHighlights[0]
    if (match?.text) return '"' + match.text.slice(0, 55) + '..."'
  }
  return r.area
}

// === SIGNAL FEED (restaurant list, sorted by buzz) ===
function renderSignals() {
  const feed = document.getElementById('signalFeed')!
  feed.innerHTML = ''
  if (!cityData) return

  const filtered = cityData.restaurants.filter(r => activeCategories.has(r.cat))
  document.getElementById('signalCount')!.textContent = String(filtered.length)

  if (filtered.length === 0) {
    feed.innerHTML = `<div class="empty-state"><div style="font-size:24px;margin-bottom:8px">🔍</div><div>${t('noResults')}</div></div>`
    return
  }

  filtered.forEach((r, i) => {
    const color = getBuzzColor(r.buzz)
    // 금액을 💰 이모지 갯수로 변환 (priceLevel 기반)
    const level = (r as any).priceLevel || 1
    const priceEmoji = '💰'.repeat(Math.max(1, Math.min(4, level)))
    const changeHtml = r.buzzChange != null && r.buzzChange !== 0
      ? `<span class="signal-change ${r.buzzChange > 0 ? 'up' : 'down'}">${r.buzzChange > 0 ? '↑' : '↓'}${Math.abs(r.buzzChange)}</span>`
      : ''
    const newHtml = r.isNew ? '<span class="signal-new">NEW</span>' : ''
    // 데이터 소스 아이콘
    const sources = [...new Set(r.signals.map(s => s.src))]
    const srcHtml = sources.map(s => `<span class="signal-source src-${s}" style="font-size:10px;padding:1px 4px">${s[0].toUpperCase()}</span>`).join('')

    const div = document.createElement('div')
    div.className = 'signal-item'
    div.style.animationDelay = `${i * 0.03}s`
    div.innerHTML = `
      <div class="signal-meta">
        <span class="signal-rank" style="color:${color}">#${i + 1}</span>
        <span class="signal-cat-tag">${r.cat}</span>
        <span class="signal-price-emoji">${priceEmoji}</span>
        <span class="signal-rating">⭐${r.rating}</span>
        ${srcHtml}
      </div>
      <div class="signal-name">${r.name} ${newHtml} ${changeHtml}</div>
      <div class="signal-desc">${getShortDesc(r)}</div>
      <div class="signal-buzz">
        <div class="buzz-bar"><div class="buzz-fill" style="width:${r.buzz}%;background:${color}"></div></div>
        <span class="buzz-score" style="color:${color}">${r.buzz}</span>
      </div>
    `
    div.addEventListener('click', () => {
      showDetail(r)
      zoomToRestaurant(r)
    })
    feed.appendChild(div)
  })
}

// === DETAIL CARD (v0.2 toggle design) ===
function showDetail(r: Restaurant) {
  const card = document.getElementById('detailCard')!
  card.style.display = 'block'
  document.getElementById('detailName')!.textContent = r.name
  document.getElementById('detailSub')!.textContent = `${r.cat} · ${r.area}`

  const bc = getBuzzClass(r.buzz)
  const openStatus = r.openNow === true
    ? `<span style="color:var(--teal)">${t('openNow')}</span>`
    : r.openNow === false
      ? `<span style="color:var(--accent)">${t('closed')}</span>`
      : ''

  // Price display
  const priceDisplay = r.priceRange || `${r.price} ${'●'.repeat(Math.max(1, Math.min(4, (r as any).priceLevel || 1)))}`

  // Summary
  const summaryHtml = r.summary
    ? `<div class="detail-summary">${r.summary}</div>`
    : ''

  // Links
  const gmapsUrl = r.googleMapsUri || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.name)}&center=${r.lat},${r.lng}`
  const websiteHtml = r.websiteUri
    ? `<a href="${r.websiteUri}" target="_blank" rel="noopener" class="detail-link">${t('website')}</a>`
    : ''

  // Service tags
  const services: string[] = []
  if (r.dineIn) services.push(t('dineIn'))
  if (r.takeout) services.push(t('takeout'))
  if (r.delivery) services.push(t('delivery'))
  const serviceHtml = services.length
    ? `<div class="detail-services">${services.map(s => `<span class="service-tag">${s}</span>`).join('')}</div>`
    : ''

  // Review highlights toggle
  let reviewsToggle = ''
  if (r.reviewHighlights && r.reviewHighlights.length > 0) {
    const reviewItems = r.reviewHighlights.map(rv =>
      `<div class="review-item">
        <div class="review-rating">${'⭐'.repeat(Math.min(rv.rating, 5))}</div>
        <div class="review-text">"${rv.text}"</div>
        ${rv.author ? `<div class="review-author">— ${rv.author}${rv.time ? `, ${rv.time}` : ''}</div>` : ''}
      </div>`
    ).join('')
    reviewsToggle = `
      <div class="toggle-section">
        <button class="toggle-btn" data-target="reviews-content">▸ ${t('reviewHighlights')} (${r.reviewHighlights.length})</button>
        <div class="toggle-content" id="reviews-content">${reviewItems}</div>
      </div>
    `
  }

  // Opening hours toggle
  let hoursToggle = ''
  if (r.openingHours && r.openingHours.length > 0) {
    const hoursList = r.openingHours.map(h => `<div class="hours-item">${h}</div>`).join('')
    const phoneHtml = r.phone ? `<div class="hours-item" style="margin-top:6px">📞 ${r.phone}</div>` : ''
    hoursToggle = `
      <div class="toggle-section">
        <button class="toggle-btn" data-target="hours-content">▸ ${t('details')}</button>
        <div class="toggle-content" id="hours-content">
          ${hoursList}
          ${phoneHtml}
          ${serviceHtml}
        </div>
      </div>
    `
  }

  // Cross-platform ratings
  const isKo = getLang() === 'ko'
  const ratings: string[] = []
  ratings.push(`<div class="xp-rating"><span class="signal-source src-google" style="font-size:8px">G</span> ⭐${r.rating} (${r.reviews})</div>`)
  if (r.fsq_rating) {
    ratings.push(`<div class="xp-rating"><span class="signal-source src-foursquare" style="font-size:8px">F</span> ${r.fsq_rating}/10${r.fsq_popularity ? ` · pop ${Math.round((r.fsq_popularity as number) * 100)}%` : ''}</div>`)
  } else {
    ratings.push(`<div class="xp-rating" style="opacity:.5"><span class="signal-source src-foursquare" style="font-size:8px">F</span> <span style="font-size:10px;color:var(--text3)">${t('notLinked')}</span></div>`)
  }

  // OSM extra info
  const osmTags: string[] = []
  if (r.cuisine) osmTags.push(`🍽️ ${r.cuisine}`)
  if (r.outdoor_seating === 'yes') osmTags.push(isKo ? '🪑 야외석' : '🪑 Outdoor')
  if (r.internet_access && r.internet_access !== 'no') osmTags.push('📶 WiFi')
  if (r.wheelchair === 'yes') osmTags.push(isKo ? '♿ 휠체어' : '♿ Accessible')
  if ((r as any).smoking === 'no') osmTags.push(isKo ? '🚭 금연' : '🚭 Non-smoking')
  if ((r as any).reservation) osmTags.push(isKo ? '📋 예약 가능' : '📋 Reservable')
  if ((r as any).payment_cards === 'yes') osmTags.push('💳')
  if ((r as any).payment_cash === 'yes') osmTags.push('💵')

  let sourcesToggle = ''
  if (ratings.length > 1 || osmTags.length > 0) {
    const osmHtml = osmTags.length ? `<div class="osm-tags">${osmTags.join(' · ')}</div>` : ''
    sourcesToggle = `
      <div class="toggle-section">
        <button class="toggle-btn" data-target="sources-content">▸ ${isKo ? '평점 비교' : 'Cross-platform Ratings'} (${ratings.length}${osmTags.length ? '+' : ''})</button>
        <div class="toggle-content" id="sources-content">
          ${ratings.join('')}
          ${osmHtml}
        </div>
      </div>
    `
  }

  // Signals toggle
  const signalsHtml = r.signals
    .map(s => `<div class="detail-signal"><span class="signal-source src-${s.src}" style="font-size:8px">${s.src.toUpperCase()}</span>${s.text}</div>`)
    .join('')
  const signalsToggle = `
    <div class="toggle-section">
      <button class="toggle-btn" data-target="signals-content">▸ ${t('signalsLabel')} (${r.signals.length})</button>
      <div class="toggle-content" id="signals-content">${signalsHtml}</div>
    </div>
  `

  document.getElementById('detailBody')!.innerHTML = `
    <div style="display:flex;align-items:baseline;gap:12px;margin-bottom:10px">
      <div class="buzz-large ${bc}">${r.buzz}</div>
      <div style="font-family:var(--font-mono);font-size:10px;color:var(--text3)">BUZZ SCORE</div>
      ${r.buzzChange != null && r.buzzChange !== 0 ? `<span class="buzz-change ${r.buzzChange > 0 ? 'up' : 'down'}">${r.buzzChange > 0 ? '↑' : '↓'}${Math.abs(r.buzzChange)}</span>` : ''}
      ${r.isNew ? '<span class="badge-new">NEW</span>' : ''}
    </div>
    <div class="detail-info-row">
      <span>⭐ ${r.rating} (${r.reviews})</span>
      <span>💰 ${priceDisplay}</span>
      ${openStatus ? `<span>${openStatus}</span>` : ''}
    </div>
    ${summaryHtml}
    <div class="detail-links">
      <a href="${gmapsUrl}" target="_blank" rel="noopener" class="detail-link">📍 Google Maps</a>
      ${websiteHtml}
    </div>
    ${reviewsToggle}
    ${sourcesToggle}
    ${hoursToggle}
    ${signalsToggle}
  `

  // Toggle event listeners
  card.querySelectorAll('.toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target')!
      const content = document.getElementById(targetId)!
      const isOpen = content.classList.toggle('open')
      btn.textContent = btn.textContent!.replace(/^[▸▾]/, isOpen ? '▾' : '▸')
    })
  })
}

function closeDetail() {
  document.getElementById('detailCard')!.style.display = 'none'
}

// === BRIEF ===
let briefIdx = 0
function renderBrief() {
  if (!cityData || !cityData.brief.length) {
    document.getElementById('briefText')!.textContent = t('analyzing')
    return
  }
  briefIdx = 0
  rotateBrief()
}

function rotateBrief() {
  if (!cityData || !cityData.brief.length) return
  document.getElementById('briefText')!.innerHTML = cityData.brief[briefIdx]
  briefIdx = (briefIdx + 1) % cityData.brief.length
}

// === STATS ===
function updateStats() {
  if (!cityData) return
  const filtered = cityData.restaurants.filter((r) => activeCategories.has(r.cat))
  const signalCount = filtered.reduce((sum, r) => sum + r.signals.length, 0)
  document.getElementById('totalSignals')!.textContent = String(signalCount)
  document.getElementById('hotZones')!.textContent = String(
    filtered.filter((r) => r.buzz >= 75).length
  )
}

function updateTimestamp() {
  if (!cityData?.updatedAt) {
    document.getElementById('updateBadge')!.textContent = t('noData')
    return
  }
  const diff = Date.now() - new Date(cityData.updatedAt).getTime()
  const mins = Math.floor(diff / 60000)
  const hours = Math.floor(mins / 60)
  const badge = document.getElementById('updateBadge')!
  if (hours > 0) {
    badge.textContent = `${t('updated')} ${hours}h ${t('ago')}`
  } else {
    badge.textContent = `${t('updated')} ${mins}m ${t('ago')}`
  }
}

// === TIME BUTTONS ===
function initTimeButtons() {
  document.querySelectorAll<HTMLButtonElement>('.time-btn:not(.disabled)').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.time-btn').forEach((b) => b.classList.remove('active'))
      btn.classList.add('active')
    })
  })
}

// === LANGUAGE TOGGLE ===
function initLangToggle() {
  initLang()
  const btn = document.getElementById('langToggle')!
  btn.textContent = getLang() === 'ko' ? 'EN' : '한국어'

  btn.addEventListener('click', () => {
    const newLang: Lang = getLang() === 'ko' ? 'en' : 'ko'
    setLang(newLang)
    btn.textContent = newLang === 'ko' ? 'EN' : '한국어'
    closeDetail()
    if (currentCity.id === 'world') {
      switchToWorld()
    } else {
      switchCity(currentCity)
    }
  })
}

// === FEEDBACK (Tally popup) ===
declare const Tally: { openPopup: (id: string, options?: Record<string, unknown>) => void } | undefined

function initFeedback() {
  const btn = document.getElementById('feedbackBtn')!
  btn.addEventListener('click', () => {
    if (typeof Tally !== 'undefined') {
      Tally.openPopup('pbVN08', {
        layout: 'modal',
        width: 400,
        hideTitle: true,
        overlay: true,
        autoClose: 3000,
        hiddenFields: {
          city: currentCity.id,
          lang: getLang(),
          page: window.location.href,
        },
      })
    }
  })
}

// === INIT ===
function init() {
  initMap()
  initCitySelect()
  initTimeButtons()
  initLangToggle()
  document.getElementById('detailClose')!.addEventListener('click', closeDetail)
  initFeedback()

  // Brief rotation
  setInterval(rotateBrief, 8000)

  // Load world view as default
  switchToWorld()
}

init()
