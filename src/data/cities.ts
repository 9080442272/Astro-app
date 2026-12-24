import type { CityInfo } from '@/types/astrology';

export const CITIES: CityInfo[] = [
  // Tamil Nadu
  { name: 'Chennai', nameTa: 'சென்னை', state: 'Tamil Nadu', country: 'India', lat: 13.0827, lon: 80.2707, tz: 'Asia/Kolkata' },
  { name: 'Coimbatore', nameTa: 'கோயம்புத்தூர்', state: 'Tamil Nadu', country: 'India', lat: 11.0168, lon: 76.9558, tz: 'Asia/Kolkata' },
  { name: 'Madurai', nameTa: 'மதுரை', state: 'Tamil Nadu', country: 'India', lat: 9.9252, lon: 78.1198, tz: 'Asia/Kolkata' },
  { name: 'Tiruchirappalli', nameTa: 'திருச்சிராப்பள்ளி', state: 'Tamil Nadu', country: 'India', lat: 10.7905, lon: 78.7047, tz: 'Asia/Kolkata' },
  { name: 'Salem', nameTa: 'சேலம்', state: 'Tamil Nadu', country: 'India', lat: 11.6643, lon: 78.1460, tz: 'Asia/Kolkata' },
  { name: 'Tirunelveli', nameTa: 'திருநெல்வேலி', state: 'Tamil Nadu', country: 'India', lat: 8.7139, lon: 77.7567, tz: 'Asia/Kolkata' },
  { name: 'Erode', nameTa: 'ஈரோடு', state: 'Tamil Nadu', country: 'India', lat: 11.3410, lon: 77.7172, tz: 'Asia/Kolkata' },
  { name: 'Thanjavur', nameTa: 'தஞ்சாவூர்', state: 'Tamil Nadu', country: 'India', lat: 10.7870, lon: 79.1378, tz: 'Asia/Kolkata' },
  { name: 'Kumbakonam', nameTa: 'கும்பகோணம்', state: 'Tamil Nadu', country: 'India', lat: 10.9602, lon: 79.3845, tz: 'Asia/Kolkata' },
  { name: 'Vellore', nameTa: 'வேலூர்', state: 'Tamil Nadu', country: 'India', lat: 12.9165, lon: 79.1325, tz: 'Asia/Kolkata' },
  { name: 'Kanchipuram', nameTa: 'காஞ்சிபுரம்', state: 'Tamil Nadu', country: 'India', lat: 12.8342, lon: 79.7036, tz: 'Asia/Kolkata' },
  { name: 'Thoothukudi', nameTa: 'தூத்துக்குடி', state: 'Tamil Nadu', country: 'India', lat: 8.7642, lon: 78.1348, tz: 'Asia/Kolkata' },
  { name: 'Nagercoil', nameTa: 'நாகர்கோவில்', state: 'Tamil Nadu', country: 'India', lat: 8.1833, lon: 77.4119, tz: 'Asia/Kolkata' },
  { name: 'Kanyakumari', nameTa: 'கன்னியாகுமரி', state: 'Tamil Nadu', country: 'India', lat: 8.0883, lon: 77.5385, tz: 'Asia/Kolkata' },
  { name: 'Dindigul', nameTa: 'திண்டுக்கல்', state: 'Tamil Nadu', country: 'India', lat: 10.3624, lon: 77.9695, tz: 'Asia/Kolkata' },
  { name: 'Karur', nameTa: 'கரூர்', state: 'Tamil Nadu', country: 'India', lat: 10.9601, lon: 78.0766, tz: 'Asia/Kolkata' },
  { name: 'Hosur', nameTa: 'ஓசூர்', state: 'Tamil Nadu', country: 'India', lat: 12.7409, lon: 77.8253, tz: 'Asia/Kolkata' },
  { name: 'Ooty', nameTa: 'ஊட்டி', state: 'Tamil Nadu', country: 'India', lat: 11.4102, lon: 76.6950, tz: 'Asia/Kolkata' },
  { name: 'Puducherry', nameTa: 'புதுச்சேரி', state: 'Puducherry', country: 'India', lat: 11.9416, lon: 79.8083, tz: 'Asia/Kolkata' },
  { name: 'Tiruppur', nameTa: 'திருப்பூர்', state: 'Tamil Nadu', country: 'India', lat: 11.1085, lon: 77.3411, tz: 'Asia/Kolkata' },
  { name: 'Cuddalore', nameTa: 'கடலூர்', state: 'Tamil Nadu', country: 'India', lat: 11.7480, lon: 79.7714, tz: 'Asia/Kolkata' },
  { name: 'Rameswaram', nameTa: 'ராமேஸ்வரம்', state: 'Tamil Nadu', country: 'India', lat: 9.2876, lon: 79.3129, tz: 'Asia/Kolkata' },
  { name: 'Tiruvannamalai', nameTa: 'திருவண்ணாமலை', state: 'Tamil Nadu', country: 'India', lat: 12.2253, lon: 79.0747, tz: 'Asia/Kolkata' },
  { name: 'Sivakasi', nameTa: 'சிவகாசி', state: 'Tamil Nadu', country: 'India', lat: 9.4533, lon: 77.8024, tz: 'Asia/Kolkata' },
  { name: 'Karaikudi', nameTa: 'காரைக்குடி', state: 'Tamil Nadu', country: 'India', lat: 10.0731, lon: 78.7802, tz: 'Asia/Kolkata' },
  { name: 'Kodaikanal', nameTa: 'கொடைக்கானல்', state: 'Tamil Nadu', country: 'India', lat: 10.2381, lon: 77.4892, tz: 'Asia/Kolkata' },

  // Rest of India
  { name: 'Bengaluru', nameTa: 'பெங்களூரு', state: 'Karnataka', country: 'India', lat: 12.9716, lon: 77.5946, tz: 'Asia/Kolkata' },
  { name: 'Hyderabad', nameTa: 'ஹைதராபாத்', state: 'Telangana', country: 'India', lat: 17.3850, lon: 78.4867, tz: 'Asia/Kolkata' },
  { name: 'Mumbai', nameTa: 'மும்பை', state: 'Maharashtra', country: 'India', lat: 19.0760, lon: 72.8777, tz: 'Asia/Kolkata' },
  { name: 'New Delhi', nameTa: 'புது தில்லி', state: 'Delhi', country: 'India', lat: 28.6139, lon: 77.2090, tz: 'Asia/Kolkata' },
  { name: 'Kochi', nameTa: 'கொச்சி', state: 'Kerala', country: 'India', lat: 9.9312, lon: 76.2673, tz: 'Asia/Kolkata' },
  { name: 'Thiruvananthapuram', nameTa: 'திருவனந்தபுரம்', state: 'Kerala', country: 'India', lat: 8.5241, lon: 76.9366, tz: 'Asia/Kolkata' },
  { name: 'Mysuru', nameTa: 'மைசூரு', state: 'Karnataka', country: 'India', lat: 12.2958, lon: 76.6394, tz: 'Asia/Kolkata' },
  { name: 'Pune', nameTa: 'புனே', state: 'Maharashtra', country: 'India', lat: 18.5204, lon: 73.8567, tz: 'Asia/Kolkata' },
  { name: 'Kolkata', nameTa: 'கொல்கத்தா', state: 'West Bengal', country: 'India', lat: 22.5726, lon: 88.3639, tz: 'Asia/Kolkata' },
  { name: 'Ahmedabad', nameTa: 'அகமதாபாத்', state: 'Gujarat', country: 'India', lat: 23.0225, lon: 72.5714, tz: 'Asia/Kolkata' },
  { name: 'Jaipur', nameTa: 'ஜெய்ப்பூர்', state: 'Rajasthan', country: 'India', lat: 26.9124, lon: 75.7873, tz: 'Asia/Kolkata' },
  { name: 'Varanasi', nameTa: 'வாரணாசி', state: 'Uttar Pradesh', country: 'India', lat: 25.3176, lon: 82.9739, tz: 'Asia/Kolkata' },
  { name: 'Tirupati', nameTa: 'திருப்பதி', state: 'Andhra Pradesh', country: 'India', lat: 13.6288, lon: 79.4192, tz: 'Asia/Kolkata' },

  // Tamil Diaspora & Global Cities
  { name: 'Colombo', nameTa: 'கொழும்பு', state: 'Western', country: 'Sri Lanka', lat: 6.9271, lon: 79.8612, tz: 'Asia/Colombo' },
  { name: 'Jaffna', nameTa: 'யாழ்ப்பாணம்', state: 'Northern', country: 'Sri Lanka', lat: 9.6615, lon: 80.0255, tz: 'Asia/Colombo' },
  { name: 'Singapore', nameTa: 'சிங்கப்பூர்', state: '', country: 'Singapore', lat: 1.3521, lon: 103.8198, tz: 'Asia/Singapore' },
  { name: 'Kuala Lumpur', nameTa: 'கோலாலம்பூர்', state: '', country: 'Malaysia', lat: 3.1390, lon: 101.6869, tz: 'Asia/Kuala_Lumpur' },
  { name: 'Penang', nameTa: 'பினாங்கு', state: '', country: 'Malaysia', lat: 5.4141, lon: 100.3288, tz: 'Asia/Kuala_Lumpur' },
  { name: 'Dubai', nameTa: 'துபாய்', state: '', country: 'UAE', lat: 25.2048, lon: 55.2708, tz: 'Asia/Dubai' },
  { name: 'Abu Dhabi', nameTa: 'அபுதாபி', state: '', country: 'UAE', lat: 24.4539, lon: 54.3773, tz: 'Asia/Dubai' },
  { name: 'Doha', nameTa: 'தோஹா', state: '', country: 'Qatar', lat: 25.2854, lon: 51.5310, tz: 'Asia/Qatar' },
  { name: 'London', nameTa: 'லண்டன்', state: 'England', country: 'United Kingdom', lat: 51.5072, lon: -0.1276, tz: 'Europe/London' },
  { name: 'Paris', nameTa: 'பாரிஸ்', state: '', country: 'France', lat: 48.8566, lon: 2.3522, tz: 'Europe/Paris' },
  { name: 'Zurich', nameTa: 'சூரிச்', state: '', country: 'Switzerland', lat: 47.3769, lon: 8.5417, tz: 'Europe/Zurich' },
  { name: 'Toronto', nameTa: 'டொராண்டோ', state: 'ON', country: 'Canada', lat: 43.6532, lon: -79.3832, tz: 'America/Toronto' },
  { name: 'Vancouver', nameTa: 'வான்கூவர்', state: 'BC', country: 'Canada', lat: 49.2827, lon: -123.1207, tz: 'America/Vancouver' },
  { name: 'New York', nameTa: 'நியூயார்க்', state: 'NY', country: 'USA', lat: 40.7128, lon: -74.0060, tz: 'America/New_York' },
  { name: 'San Francisco', nameTa: 'சான் பிரான்சிஸ்கோ', state: 'CA', country: 'USA', lat: 37.7749, lon: -122.4194, tz: 'America/Los_Angeles' },
  { name: 'San Jose', nameTa: 'சான் ஜோஸ்', state: 'CA', country: 'USA', lat: 37.3382, lon: -121.8863, tz: 'America/Los_Angeles' },
  { name: 'Dallas', nameTa: 'டல்லாஸ்', state: 'TX', country: 'USA', lat: 32.7767, lon: -96.7970, tz: 'America/Chicago' },
  { name: 'Chicago', nameTa: 'சிகாகோ', state: 'IL', country: 'USA', lat: 41.8781, lon: -87.6298, tz: 'America/Chicago' },
  { name: 'Seattle', nameTa: 'சியாட்டில்', state: 'WA', country: 'USA', lat: 47.6062, lon: -122.3321, tz: 'America/Los_Angeles' },
  { name: 'Sydney', nameTa: 'சிட்னி', state: 'NSW', country: 'Australia', lat: -33.8688, lon: 151.2093, tz: 'Australia/Sydney' },
  { name: 'Melbourne', nameTa: 'மெல்போர்ன்', state: 'VIC', country: 'Australia', lat: -37.8136, lon: 144.9631, tz: 'Australia/Melbourne' },
  { name: 'Auckland', nameTa: 'ஆக்லாந்து', state: '', country: 'New Zealand', lat: -36.8509, lon: 174.7645, tz: 'Pacific/Auckland' },
  { name: 'Port Louis', nameTa: 'போர்ட் லூயிஸ்', state: '', country: 'Mauritius', lat: -20.1609, lon: 57.5012, tz: 'Indian/Mauritius' },
];

export function searchCities(query: string): CityInfo[] {
  const q = query.trim().toLowerCase();
  if (!q) return CITIES.slice(0, 10);
  return CITIES.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      (c.nameTa && c.nameTa.includes(q)) ||
      (c.state && c.state.toLowerCase().includes(q)) ||
      c.country.toLowerCase().includes(q)
  ).slice(0, 12);
}

export function findCityExact(cityName: string): CityInfo | undefined {
  const q = cityName.trim().toLowerCase();
  return CITIES.find((c) => c.name.toLowerCase() === q || c.nameTa === cityName.trim());
}
