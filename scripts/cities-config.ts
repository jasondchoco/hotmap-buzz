/**
 * HotMap City Configuration — 80 cities
 * Organized by region for easy expansion
 */

export interface CityConfig {
  id: string
  name: string
  nameKo: string
  lat: number
  lng: number
  zoom: number
  radius: number
  searchPoints: { lat: number; lng: number }[]
}

// === SOUTH KOREA ===
const KOREA: CityConfig[] = [
  {
    id: 'seoul', name: 'Seoul', nameKo: '서울', lat: 37.5665, lng: 126.9780, zoom: 12, radius: 3000,
    searchPoints: [
      { lat: 37.5665, lng: 126.9780 }, { lat: 37.5445, lng: 127.0567 }, { lat: 37.5233, lng: 127.0387 },
      { lat: 37.5563, lng: 126.9237 }, { lat: 37.5340, lng: 127.0003 }, { lat: 37.5133, lng: 127.0580 },
      { lat: 37.5260, lng: 126.9244 }, { lat: 37.5567, lng: 126.9370 },
    ]
  },
  {
    id: 'jeju', name: 'Jeju', nameKo: '제주', lat: 33.4996, lng: 126.5312, zoom: 12, radius: 5000,
    searchPoints: [
      { lat: 33.4996, lng: 126.5312 }, { lat: 33.2494, lng: 126.5700 },
      { lat: 33.4500, lng: 126.4000 }, { lat: 33.5100, lng: 126.5300 },
    ]
  },
  {
    id: 'busan', name: 'Busan', nameKo: '부산', lat: 35.1796, lng: 129.0756, zoom: 12, radius: 3000,
    searchPoints: [
      { lat: 35.1796, lng: 129.0756 }, { lat: 35.1590, lng: 129.1600 },
      { lat: 35.1015, lng: 129.0360 }, { lat: 35.0984, lng: 129.0325 }, { lat: 35.1550, lng: 129.0630 },
    ]
  },
]

// === JAPAN ===
const JAPAN: CityConfig[] = [
  {
    id: 'tokyo', name: 'Tokyo', nameKo: '도쿄', lat: 35.6762, lng: 139.6503, zoom: 12, radius: 3000,
    searchPoints: [
      { lat: 35.6895, lng: 139.6917 }, { lat: 35.6595, lng: 139.7005 }, { lat: 35.6717, lng: 139.7703 },
      { lat: 35.7148, lng: 139.7967 }, { lat: 35.6580, lng: 139.7015 }, { lat: 35.6684, lng: 139.7530 },
    ]
  },
  {
    id: 'osaka', name: 'Osaka', nameKo: '오사카', lat: 34.6937, lng: 135.5023, zoom: 12, radius: 3000,
    searchPoints: [
      { lat: 34.6687, lng: 135.5013 }, { lat: 34.7055, lng: 135.4983 },
      { lat: 34.6537, lng: 135.5065 }, { lat: 34.6690, lng: 135.5125 }, { lat: 34.6860, lng: 135.5260 },
    ]
  },
  {
    id: 'kyoto', name: 'Kyoto', nameKo: '교토', lat: 35.0116, lng: 135.7681, zoom: 13, radius: 3000,
    searchPoints: [
      { lat: 35.0040, lng: 135.7689 }, { lat: 35.0116, lng: 135.7681 },
      { lat: 34.9671, lng: 135.7726 }, { lat: 35.0394, lng: 135.7292 },
    ]
  },
  {
    id: 'fukuoka', name: 'Fukuoka', nameKo: '후쿠오카', lat: 33.5904, lng: 130.4017, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 33.5904, lng: 130.4017 }, { lat: 33.5889, lng: 130.3987 }]
  },
  {
    id: 'sapporo', name: 'Sapporo', nameKo: '삿포로', lat: 43.0621, lng: 141.3544, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 43.0621, lng: 141.3544 }, { lat: 43.0558, lng: 141.3500 }]
  },
]

// === SOUTHEAST ASIA ===
const SEA: CityConfig[] = [
  {
    id: 'bangkok', name: 'Bangkok', nameKo: '방콕', lat: 13.7563, lng: 100.5018, zoom: 12, radius: 3000,
    searchPoints: [
      { lat: 13.7461, lng: 100.5340 }, { lat: 13.7469, lng: 100.5141 }, { lat: 13.7563, lng: 100.5018 },
      { lat: 13.7280, lng: 100.5290 }, { lat: 13.7650, lng: 100.5380 },
    ]
  },
  {
    id: 'chiangmai', name: 'Chiang Mai', nameKo: '치앙마이', lat: 18.7883, lng: 98.9853, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 18.7883, lng: 98.9853 }, { lat: 18.7953, lng: 98.9683 }]
  },
  {
    id: 'singapore', name: 'Singapore', nameKo: '싱가포르', lat: 1.3521, lng: 103.8198, zoom: 12, radius: 3000,
    searchPoints: [
      { lat: 1.2839, lng: 103.8607 }, { lat: 1.2816, lng: 103.8445 },
      { lat: 1.3010, lng: 103.8370 }, { lat: 1.3067, lng: 103.8593 }, { lat: 1.2812, lng: 103.8451 },
    ]
  },
  {
    id: 'hanoi', name: 'Hanoi', nameKo: '하노이', lat: 21.0285, lng: 105.8542, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 21.0285, lng: 105.8542 }, { lat: 21.0340, lng: 105.8500 }, { lat: 21.0133, lng: 105.8200 }]
  },
  {
    id: 'hochiminh', name: 'Ho Chi Minh', nameKo: '호치민', lat: 10.8231, lng: 106.6297, zoom: 12, radius: 3000,
    searchPoints: [{ lat: 10.7769, lng: 106.7009 }, { lat: 10.8021, lng: 106.7144 }, { lat: 10.7900, lng: 106.6820 }]
  },
  {
    id: 'danang', name: 'Da Nang', nameKo: '다낭', lat: 16.0471, lng: 108.2068, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 16.0471, lng: 108.2068 }, { lat: 16.0600, lng: 108.2480 }]
  },
  {
    id: 'kualalumpur', name: 'Kuala Lumpur', nameKo: '쿠알라룸푸르', lat: 3.1390, lng: 101.6869, zoom: 12, radius: 3000,
    searchPoints: [{ lat: 3.1570, lng: 101.7116 }, { lat: 3.1390, lng: 101.6869 }, { lat: 3.1412, lng: 101.6968 }]
  },
  {
    id: 'penang', name: 'Penang', nameKo: '페낭', lat: 5.4164, lng: 100.3327, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 5.4164, lng: 100.3327 }, { lat: 5.4220, lng: 100.3400 }]
  },
  {
    id: 'manila', name: 'Manila', nameKo: '마닐라', lat: 14.5995, lng: 120.9842, zoom: 12, radius: 3000,
    searchPoints: [{ lat: 14.5547, lng: 121.0244 }, { lat: 14.5516, lng: 121.0509 }, { lat: 14.5832, lng: 121.0617 }]
  },
  {
    id: 'cebu', name: 'Cebu', nameKo: '세부', lat: 10.3157, lng: 123.8854, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 10.3157, lng: 123.8854 }, { lat: 10.3100, lng: 123.8950 }]
  },
  {
    id: 'bali', name: 'Bali', nameKo: '발리', lat: -8.3405, lng: 115.0920, zoom: 11, radius: 5000,
    searchPoints: [{ lat: -8.5069, lng: 115.2625 }, { lat: -8.5189, lng: 115.2708 }, { lat: -8.6500, lng: 115.1372 }]
  },
  {
    id: 'jakarta', name: 'Jakarta', nameKo: '자카르타', lat: -6.2088, lng: 106.8456, zoom: 12, radius: 3000,
    searchPoints: [{ lat: -6.2088, lng: 106.8456 }, { lat: -6.1751, lng: 106.8650 }]
  },
  {
    id: 'phnom_penh', name: 'Phnom Penh', nameKo: '프놈펜', lat: 11.5564, lng: 104.9282, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 11.5564, lng: 104.9282 }, { lat: 11.5700, lng: 104.9200 }]
  },
  {
    id: 'siem_reap', name: 'Siem Reap', nameKo: '시엠립', lat: 13.3671, lng: 103.8448, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 13.3671, lng: 103.8448 }]
  },
  {
    id: 'yangon', name: 'Yangon', nameKo: '양곤', lat: 16.8661, lng: 96.1951, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 16.8661, lng: 96.1951 }]
  },
]

// === EAST ASIA ===
const EAST_ASIA: CityConfig[] = [
  {
    id: 'taipei', name: 'Taipei', nameKo: '타이페이', lat: 25.0330, lng: 121.5654, zoom: 12, radius: 3000,
    searchPoints: [
      { lat: 25.0418, lng: 121.5654 }, { lat: 25.0330, lng: 121.5654 },
      { lat: 25.0340, lng: 121.5434 }, { lat: 25.0339, lng: 121.5645 }, { lat: 25.0536, lng: 121.5278 },
    ]
  },
  {
    id: 'hongkong', name: 'Hong Kong', nameKo: '홍콩', lat: 22.3193, lng: 114.1694, zoom: 13, radius: 2500,
    searchPoints: [
      { lat: 22.2818, lng: 114.1553 }, { lat: 22.3000, lng: 114.1710 },
      { lat: 22.2780, lng: 114.1730 }, { lat: 22.3200, lng: 114.1690 }, { lat: 22.2870, lng: 114.1490 },
    ]
  },
  {
    id: 'macau', name: 'Macau', nameKo: '마카오', lat: 22.1987, lng: 113.5439, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 22.1987, lng: 113.5439 }, { lat: 22.1533, lng: 113.5600 }]
  },
  {
    id: 'shanghai', name: 'Shanghai', nameKo: '상하이', lat: 31.2304, lng: 121.4737, zoom: 12, radius: 3000,
    searchPoints: [
      { lat: 31.2304, lng: 121.4737 }, { lat: 31.2194, lng: 121.4584 },
      { lat: 31.2397, lng: 121.4997 }, { lat: 31.1965, lng: 121.4436 },
    ]
  },
  {
    id: 'beijing', name: 'Beijing', nameKo: '베이징', lat: 39.9042, lng: 116.4074, zoom: 12, radius: 3000,
    searchPoints: [{ lat: 39.9042, lng: 116.4074 }, { lat: 39.9169, lng: 116.3979 }, { lat: 39.9289, lng: 116.4174 }]
  },
  {
    id: 'guangzhou', name: 'Guangzhou', nameKo: '광저우', lat: 23.1291, lng: 113.2644, zoom: 12, radius: 3000,
    searchPoints: [{ lat: 23.1291, lng: 113.2644 }, { lat: 23.1100, lng: 113.2500 }]
  },
  {
    id: 'chengdu', name: 'Chengdu', nameKo: '청두', lat: 30.5728, lng: 104.0668, zoom: 12, radius: 3000,
    searchPoints: [{ lat: 30.5728, lng: 104.0668 }, { lat: 30.6400, lng: 104.0600 }]
  },
]

// === SOUTH ASIA ===
const SOUTH_ASIA: CityConfig[] = [
  {
    id: 'mumbai', name: 'Mumbai', nameKo: '뭄바이', lat: 19.0760, lng: 72.8777, zoom: 12, radius: 3000,
    searchPoints: [{ lat: 19.0760, lng: 72.8777 }, { lat: 18.9388, lng: 72.8354 }]
  },
  {
    id: 'delhi', name: 'Delhi', nameKo: '델리', lat: 28.6139, lng: 77.2090, zoom: 12, radius: 3000,
    searchPoints: [{ lat: 28.6139, lng: 77.2090 }, { lat: 28.5355, lng: 77.2100 }]
  },
  {
    id: 'kathmandu', name: 'Kathmandu', nameKo: '카트만두', lat: 27.7172, lng: 85.3240, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 27.7172, lng: 85.3240 }]
  },
  {
    id: 'colombo', name: 'Colombo', nameKo: '콜롬보', lat: 6.9271, lng: 79.8612, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 6.9271, lng: 79.8612 }]
  },
]

// === MIDDLE EAST ===
const MIDDLE_EAST: CityConfig[] = [
  {
    id: 'dubai', name: 'Dubai', nameKo: '두바이', lat: 25.2048, lng: 55.2708, zoom: 12, radius: 3000,
    searchPoints: [{ lat: 25.2048, lng: 55.2708 }, { lat: 25.1850, lng: 55.2550 }]
  },
  {
    id: 'istanbul', name: 'Istanbul', nameKo: '이스탄불', lat: 41.0082, lng: 28.9784, zoom: 12, radius: 3000,
    searchPoints: [{ lat: 41.0082, lng: 28.9784 }, { lat: 41.0340, lng: 28.9850 }]
  },
  {
    id: 'tel_aviv', name: 'Tel Aviv', nameKo: '텔아비브', lat: 32.0853, lng: 34.7818, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 32.0853, lng: 34.7818 }]
  },
]

// === EUROPE ===
const EUROPE: CityConfig[] = [
  {
    id: 'london', name: 'London', nameKo: '런던', lat: 51.5074, lng: -0.1278, zoom: 12, radius: 3000,
    searchPoints: [{ lat: 51.5074, lng: -0.1278 }, { lat: 51.5135, lng: -0.0983 }, { lat: 51.5107, lng: -0.1340 }]
  },
  {
    id: 'paris', name: 'Paris', nameKo: '파리', lat: 48.8566, lng: 2.3522, zoom: 12, radius: 3000,
    searchPoints: [{ lat: 48.8566, lng: 2.3522 }, { lat: 48.8530, lng: 2.3499 }, { lat: 48.8620, lng: 2.3400 }]
  },
  {
    id: 'barcelona', name: 'Barcelona', nameKo: '바르셀로나', lat: 41.3874, lng: 2.1686, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 41.3874, lng: 2.1686 }, { lat: 41.3818, lng: 2.1685 }]
  },
  {
    id: 'rome', name: 'Rome', nameKo: '로마', lat: 41.9028, lng: 12.4964, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 41.9028, lng: 12.4964 }, { lat: 41.8919, lng: 12.4922 }]
  },
  {
    id: 'amsterdam', name: 'Amsterdam', nameKo: '암스테르담', lat: 52.3676, lng: 4.9041, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 52.3676, lng: 4.9041 }, { lat: 52.3702, lng: 4.8952 }]
  },
  {
    id: 'berlin', name: 'Berlin', nameKo: '베를린', lat: 52.5200, lng: 13.4050, zoom: 12, radius: 3000,
    searchPoints: [{ lat: 52.5200, lng: 13.4050 }, { lat: 52.5000, lng: 13.4450 }]
  },
  {
    id: 'lisbon', name: 'Lisbon', nameKo: '리스본', lat: 38.7223, lng: -9.1393, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 38.7223, lng: -9.1393 }, { lat: 38.7139, lng: -9.1334 }]
  },
  {
    id: 'prague', name: 'Prague', nameKo: '프라하', lat: 50.0755, lng: 14.4378, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 50.0755, lng: 14.4378 }, { lat: 50.0870, lng: 14.4210 }]
  },
  {
    id: 'vienna', name: 'Vienna', nameKo: '빈', lat: 48.2082, lng: 16.3738, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 48.2082, lng: 16.3738 }]
  },
  {
    id: 'copenhagen', name: 'Copenhagen', nameKo: '코펜하겐', lat: 55.6761, lng: 12.5683, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 55.6761, lng: 12.5683 }]
  },
  {
    id: 'athens', name: 'Athens', nameKo: '아테네', lat: 37.9838, lng: 23.7275, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 37.9838, lng: 23.7275 }]
  },
  {
    id: 'zurich', name: 'Zurich', nameKo: '취리히', lat: 47.3769, lng: 8.5417, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 47.3769, lng: 8.5417 }]
  },
  {
    id: 'milan', name: 'Milan', nameKo: '밀라노', lat: 45.4642, lng: 9.1900, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 45.4642, lng: 9.1900 }]
  },
  {
    id: 'madrid', name: 'Madrid', nameKo: '마드리드', lat: 40.4168, lng: -3.7038, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 40.4168, lng: -3.7038 }, { lat: 40.4203, lng: -3.6887 }]
  },
  {
    id: 'budapest', name: 'Budapest', nameKo: '부다페스트', lat: 47.4979, lng: 19.0402, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 47.4979, lng: 19.0402 }]
  },
]

// === AMERICAS ===
const AMERICAS: CityConfig[] = [
  {
    id: 'newyork', name: 'New York', nameKo: '뉴욕', lat: 40.7128, lng: -74.0060, zoom: 12, radius: 3000,
    searchPoints: [{ lat: 40.7580, lng: -73.9855 }, { lat: 40.7260, lng: -73.9897 }, { lat: 40.7484, lng: -73.9857 }]
  },
  {
    id: 'losangeles', name: 'Los Angeles', nameKo: 'LA', lat: 34.0522, lng: -118.2437, zoom: 12, radius: 3000,
    searchPoints: [{ lat: 34.0522, lng: -118.2437 }, { lat: 34.0195, lng: -118.4912 }]
  },
  {
    id: 'sanfrancisco', name: 'San Francisco', nameKo: '샌프란시스코', lat: 37.7749, lng: -122.4194, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 37.7749, lng: -122.4194 }, { lat: 37.7856, lng: -122.4090 }]
  },
  {
    id: 'mexicocity', name: 'Mexico City', nameKo: '멕시코시티', lat: 19.4326, lng: -99.1332, zoom: 12, radius: 3000,
    searchPoints: [{ lat: 19.4326, lng: -99.1332 }, { lat: 19.4236, lng: -99.1670 }]
  },
  {
    id: 'lima', name: 'Lima', nameKo: '리마', lat: -12.0464, lng: -77.0428, zoom: 13, radius: 3000,
    searchPoints: [{ lat: -12.0464, lng: -77.0428 }, { lat: -12.1150, lng: -77.0450 }]
  },
  {
    id: 'buenosaires', name: 'Buenos Aires', nameKo: '부에노스아이레스', lat: -34.6037, lng: -58.3816, zoom: 12, radius: 3000,
    searchPoints: [{ lat: -34.6037, lng: -58.3816 }, { lat: -34.5875, lng: -58.3974 }]
  },
  {
    id: 'saopaulo', name: 'São Paulo', nameKo: '상파울루', lat: -23.5505, lng: -46.6333, zoom: 12, radius: 3000,
    searchPoints: [{ lat: -23.5505, lng: -46.6333 }, { lat: -23.5614, lng: -46.6560 }]
  },
]

// === OCEANIA ===
const OCEANIA: CityConfig[] = [
  {
    id: 'sydney', name: 'Sydney', nameKo: '시드니', lat: -33.8688, lng: 151.2093, zoom: 13, radius: 3000,
    searchPoints: [{ lat: -33.8688, lng: 151.2093 }, { lat: -33.8568, lng: 151.2153 }]
  },
  {
    id: 'melbourne', name: 'Melbourne', nameKo: '멜버른', lat: -37.8136, lng: 144.9631, zoom: 13, radius: 3000,
    searchPoints: [{ lat: -37.8136, lng: 144.9631 }, { lat: -37.7963, lng: 144.9670 }]
  },
  {
    id: 'auckland', name: 'Auckland', nameKo: '오클랜드', lat: -36.8485, lng: 174.7633, zoom: 13, radius: 3000,
    searchPoints: [{ lat: -36.8485, lng: 174.7633 }]
  },
]

// === AFRICA ===
const AFRICA: CityConfig[] = [
  {
    id: 'capetown', name: 'Cape Town', nameKo: '케이프타운', lat: -33.9249, lng: 18.4241, zoom: 13, radius: 3000,
    searchPoints: [{ lat: -33.9249, lng: 18.4241 }, { lat: -33.9180, lng: 18.4160 }]
  },
  {
    id: 'marrakech', name: 'Marrakech', nameKo: '마라케시', lat: 31.6295, lng: -7.9811, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 31.6295, lng: -7.9811 }]
  },
  {
    id: 'cairo', name: 'Cairo', nameKo: '카이로', lat: 30.0444, lng: 31.2357, zoom: 13, radius: 3000,
    searchPoints: [{ lat: 30.0444, lng: 31.2357 }]
  },
]

export const ALL_CITIES: CityConfig[] = [
  ...KOREA, ...JAPAN, ...SEA, ...EAST_ASIA,
  ...SOUTH_ASIA, ...MIDDLE_EAST, ...EUROPE, ...AMERICAS, ...OCEANIA, ...AFRICA,
]

// Region grouping for frontend
export const REGIONS = {
  'Korea': KOREA.map(c => c.id),
  'Japan': JAPAN.map(c => c.id),
  'Southeast Asia': SEA.map(c => c.id),
  'East Asia': EAST_ASIA.map(c => c.id),
  'South Asia': SOUTH_ASIA.map(c => c.id),
  'Middle East': MIDDLE_EAST.map(c => c.id),
  'Europe': EUROPE.map(c => c.id),
  'Americas': AMERICAS.map(c => c.id),
  'Oceania': OCEANIA.map(c => c.id),
  'Africa': AFRICA.map(c => c.id),
}
