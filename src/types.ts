export interface Signal {
  src: 'google' | 'tiktok' | 'insta' | 'user' | 'osm' | 'foursquare'
  text: string
  time: string
}

export interface ReviewHighlight {
  rating: number
  text: string
  author?: string
  time?: string
}

export interface Restaurant {
  name: string
  nameLocal?: string
  cat: string
  lat: number
  lng: number
  buzz: number
  area: string
  price: string
  priceRange?: string
  rating: string
  reviews: string
  signals: Signal[]
  menu: string
  // v0.2 fields
  summary?: string
  websiteUri?: string
  googleMapsUri?: string
  phone?: string
  openNow?: boolean
  openingHours?: string[]
  reviewHighlights?: ReviewHighlight[]
  dineIn?: boolean
  takeout?: boolean
  delivery?: boolean
  // v0.2 trend fields
  buzzChange?: number  // e.g. +12, -5 (vs previous week)
  isNew?: boolean      // first appearance this week
  // enrichment fields (from Overpass/Yelp/Foursquare)
  cuisine?: string
  wheelchair?: string
  outdoor_seating?: string
  internet_access?: string
  fsq_rating?: number
  fsq_popularity?: number
  [key: string]: unknown  // allow additional enrichment fields
}

export interface CityData {
  id: string
  name: string
  nameKo: string
  lat: number
  lng: number
  zoom: number
  restaurants: Restaurant[]
  updatedAt: string
  brief: string[]
}

export type TimeRange = '24h' | '7d' | '1m' | '1y'
