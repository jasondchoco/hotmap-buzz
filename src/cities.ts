export interface CityMeta {
  id: string
  name: string
  nameKo: string
  lat: number
  lng: number
  zoom: number
  region: string
}

export const CITIES: CityMeta[] = [
  // Korea
  { id: 'seoul', name: 'Seoul', nameKo: '서울', lat: 37.5665, lng: 126.9780, zoom: 12, region: 'Korea' },
  { id: 'jeju', name: 'Jeju', nameKo: '제주', lat: 33.4996, lng: 126.5312, zoom: 12, region: 'Korea' },
  { id: 'busan', name: 'Busan', nameKo: '부산', lat: 35.1796, lng: 129.0756, zoom: 12, region: 'Korea' },
  // Japan
  { id: 'tokyo', name: 'Tokyo', nameKo: '도쿄', lat: 35.6762, lng: 139.6503, zoom: 12, region: 'Japan' },
  { id: 'osaka', name: 'Osaka', nameKo: '오사카', lat: 34.6937, lng: 135.5023, zoom: 12, region: 'Japan' },
  { id: 'kyoto', name: 'Kyoto', nameKo: '교토', lat: 35.0116, lng: 135.7681, zoom: 13, region: 'Japan' },
  { id: 'fukuoka', name: 'Fukuoka', nameKo: '후쿠오카', lat: 33.5904, lng: 130.4017, zoom: 13, region: 'Japan' },
  { id: 'sapporo', name: 'Sapporo', nameKo: '삿포로', lat: 43.0621, lng: 141.3544, zoom: 13, region: 'Japan' },
  // Southeast Asia
  { id: 'bangkok', name: 'Bangkok', nameKo: '방콕', lat: 13.7563, lng: 100.5018, zoom: 12, region: 'Southeast Asia' },
  { id: 'chiangmai', name: 'Chiang Mai', nameKo: '치앙마이', lat: 18.7883, lng: 98.9853, zoom: 13, region: 'Southeast Asia' },
  { id: 'singapore', name: 'Singapore', nameKo: '싱가포르', lat: 1.3521, lng: 103.8198, zoom: 12, region: 'Southeast Asia' },
  { id: 'hanoi', name: 'Hanoi', nameKo: '하노이', lat: 21.0285, lng: 105.8542, zoom: 13, region: 'Southeast Asia' },
  { id: 'hochiminh', name: 'Ho Chi Minh', nameKo: '호치민', lat: 10.8231, lng: 106.6297, zoom: 12, region: 'Southeast Asia' },
  { id: 'danang', name: 'Da Nang', nameKo: '다낭', lat: 16.0471, lng: 108.2068, zoom: 13, region: 'Southeast Asia' },
  { id: 'kualalumpur', name: 'Kuala Lumpur', nameKo: '쿠알라룸푸르', lat: 3.1390, lng: 101.6869, zoom: 12, region: 'Southeast Asia' },
  { id: 'penang', name: 'Penang', nameKo: '페낭', lat: 5.4164, lng: 100.3327, zoom: 13, region: 'Southeast Asia' },
  { id: 'manila', name: 'Manila', nameKo: '마닐라', lat: 14.5995, lng: 120.9842, zoom: 12, region: 'Southeast Asia' },
  { id: 'cebu', name: 'Cebu', nameKo: '세부', lat: 10.3157, lng: 123.8854, zoom: 13, region: 'Southeast Asia' },
  { id: 'bali', name: 'Bali', nameKo: '발리', lat: -8.3405, lng: 115.0920, zoom: 11, region: 'Southeast Asia' },
  { id: 'jakarta', name: 'Jakarta', nameKo: '자카르타', lat: -6.2088, lng: 106.8456, zoom: 12, region: 'Southeast Asia' },
  { id: 'phnom_penh', name: 'Phnom Penh', nameKo: '프놈펜', lat: 11.5564, lng: 104.9282, zoom: 13, region: 'Southeast Asia' },
  { id: 'siem_reap', name: 'Siem Reap', nameKo: '시엠립', lat: 13.3671, lng: 103.8448, zoom: 13, region: 'Southeast Asia' },
  { id: 'yangon', name: 'Yangon', nameKo: '양곤', lat: 16.8661, lng: 96.1951, zoom: 13, region: 'Southeast Asia' },
  // East Asia
  { id: 'taipei', name: 'Taipei', nameKo: '타이페이', lat: 25.0330, lng: 121.5654, zoom: 12, region: 'East Asia' },
  { id: 'hongkong', name: 'Hong Kong', nameKo: '홍콩', lat: 22.3193, lng: 114.1694, zoom: 13, region: 'East Asia' },
  { id: 'macau', name: 'Macau', nameKo: '마카오', lat: 22.1987, lng: 113.5439, zoom: 13, region: 'East Asia' },
  { id: 'shanghai', name: 'Shanghai', nameKo: '상하이', lat: 31.2304, lng: 121.4737, zoom: 12, region: 'East Asia' },
  { id: 'beijing', name: 'Beijing', nameKo: '베이징', lat: 39.9042, lng: 116.4074, zoom: 12, region: 'East Asia' },
  { id: 'guangzhou', name: 'Guangzhou', nameKo: '광저우', lat: 23.1291, lng: 113.2644, zoom: 12, region: 'East Asia' },
  { id: 'chengdu', name: 'Chengdu', nameKo: '청두', lat: 30.5728, lng: 104.0668, zoom: 12, region: 'East Asia' },
  // South Asia
  { id: 'mumbai', name: 'Mumbai', nameKo: '뭄바이', lat: 19.0760, lng: 72.8777, zoom: 12, region: 'South Asia' },
  { id: 'delhi', name: 'Delhi', nameKo: '델리', lat: 28.6139, lng: 77.2090, zoom: 12, region: 'South Asia' },
  { id: 'kathmandu', name: 'Kathmandu', nameKo: '카트만두', lat: 27.7172, lng: 85.3240, zoom: 13, region: 'South Asia' },
  { id: 'colombo', name: 'Colombo', nameKo: '콜롬보', lat: 6.9271, lng: 79.8612, zoom: 13, region: 'South Asia' },
  // Middle East
  { id: 'dubai', name: 'Dubai', nameKo: '두바이', lat: 25.2048, lng: 55.2708, zoom: 12, region: 'Middle East' },
  { id: 'istanbul', name: 'Istanbul', nameKo: '이스탄불', lat: 41.0082, lng: 28.9784, zoom: 12, region: 'Middle East' },
  { id: 'tel_aviv', name: 'Tel Aviv', nameKo: '텔아비브', lat: 32.0853, lng: 34.7818, zoom: 13, region: 'Middle East' },
  // Europe
  { id: 'london', name: 'London', nameKo: '런던', lat: 51.5074, lng: -0.1278, zoom: 12, region: 'Europe' },
  { id: 'paris', name: 'Paris', nameKo: '파리', lat: 48.8566, lng: 2.3522, zoom: 12, region: 'Europe' },
  { id: 'barcelona', name: 'Barcelona', nameKo: '바르셀로나', lat: 41.3874, lng: 2.1686, zoom: 13, region: 'Europe' },
  { id: 'rome', name: 'Rome', nameKo: '로마', lat: 41.9028, lng: 12.4964, zoom: 13, region: 'Europe' },
  { id: 'amsterdam', name: 'Amsterdam', nameKo: '암스테르담', lat: 52.3676, lng: 4.9041, zoom: 13, region: 'Europe' },
  { id: 'berlin', name: 'Berlin', nameKo: '베를린', lat: 52.5200, lng: 13.4050, zoom: 12, region: 'Europe' },
  { id: 'lisbon', name: 'Lisbon', nameKo: '리스본', lat: 38.7223, lng: -9.1393, zoom: 13, region: 'Europe' },
  { id: 'prague', name: 'Prague', nameKo: '프라하', lat: 50.0755, lng: 14.4378, zoom: 13, region: 'Europe' },
  { id: 'vienna', name: 'Vienna', nameKo: '빈', lat: 48.2082, lng: 16.3738, zoom: 13, region: 'Europe' },
  { id: 'copenhagen', name: 'Copenhagen', nameKo: '코펜하겐', lat: 55.6761, lng: 12.5683, zoom: 13, region: 'Europe' },
  { id: 'athens', name: 'Athens', nameKo: '아테네', lat: 37.9838, lng: 23.7275, zoom: 13, region: 'Europe' },
  { id: 'zurich', name: 'Zurich', nameKo: '취리히', lat: 47.3769, lng: 8.5417, zoom: 13, region: 'Europe' },
  { id: 'milan', name: 'Milan', nameKo: '밀라노', lat: 45.4642, lng: 9.1900, zoom: 13, region: 'Europe' },
  { id: 'madrid', name: 'Madrid', nameKo: '마드리드', lat: 40.4168, lng: -3.7038, zoom: 13, region: 'Europe' },
  { id: 'budapest', name: 'Budapest', nameKo: '부다페스트', lat: 47.4979, lng: 19.0402, zoom: 13, region: 'Europe' },
  // Americas
  { id: 'newyork', name: 'New York', nameKo: '뉴욕', lat: 40.7128, lng: -74.0060, zoom: 12, region: 'Americas' },
  { id: 'losangeles', name: 'Los Angeles', nameKo: 'LA', lat: 34.0522, lng: -118.2437, zoom: 12, region: 'Americas' },
  { id: 'sanfrancisco', name: 'San Francisco', nameKo: '샌프란시스코', lat: 37.7749, lng: -122.4194, zoom: 13, region: 'Americas' },
  { id: 'mexicocity', name: 'Mexico City', nameKo: '멕시코시티', lat: 19.4326, lng: -99.1332, zoom: 12, region: 'Americas' },
  { id: 'lima', name: 'Lima', nameKo: '리마', lat: -12.0464, lng: -77.0428, zoom: 13, region: 'Americas' },
  { id: 'buenosaires', name: 'Buenos Aires', nameKo: '부에노스아이레스', lat: -34.6037, lng: -58.3816, zoom: 12, region: 'Americas' },
  { id: 'saopaulo', name: 'São Paulo', nameKo: '상파울루', lat: -23.5505, lng: -46.6333, zoom: 12, region: 'Americas' },
  // Oceania
  { id: 'sydney', name: 'Sydney', nameKo: '시드니', lat: -33.8688, lng: 151.2093, zoom: 13, region: 'Oceania' },
  { id: 'melbourne', name: 'Melbourne', nameKo: '멜버른', lat: -37.8136, lng: 144.9631, zoom: 13, region: 'Oceania' },
  { id: 'auckland', name: 'Auckland', nameKo: '오클랜드', lat: -36.8485, lng: 174.7633, zoom: 13, region: 'Oceania' },
  // Africa
  { id: 'capetown', name: 'Cape Town', nameKo: '케이프타운', lat: -33.9249, lng: 18.4241, zoom: 13, region: 'Africa' },
  { id: 'marrakech', name: 'Marrakech', nameKo: '마라케시', lat: 31.6295, lng: -7.9811, zoom: 13, region: 'Africa' },
  { id: 'cairo', name: 'Cairo', nameKo: '카이로', lat: 30.0444, lng: 31.2357, zoom: 13, region: 'Africa' },
]

export const REGIONS = [...new Set(CITIES.map(c => c.region))]
