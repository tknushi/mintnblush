export const COUNTRIES = [
  {
    id: "japan",
    name: "Japan",
    tagline: "Cherry blossoms & ancient temples",
    image:
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=1200&auto=format&fit=crop",
    cities: ["Tokyo", "Kyoto", "Osaka", "Hiroshima", "Nara"],
    description:
      "Discover a blend of ultramodern cities and timeless traditions, from neon-lit streets to serene shrines.",
    pricePerNight: 120,
    bestTime: "Mar - May, Oct - Nov",
  },
  {
    id: "switzerland",
    name: "Switzerland",
    tagline: "Alpine peaks & crystal lakes",
    image:
      "https://images.unsplash.com/photo-1527668751128-ff62f63e42a4?w=1200&q=80&auto=format&fit=crop",
    cities: ["Zurich", "Geneva", "Zermatt", "Lucerne", "Bern"],
    description:
      "Experience breathtaking mountain scenery, charming villages, and world-class skiing in the heart of Europe.",
    pricePerNight: 180,
    bestTime: "Jun - Sep, Dec - Feb",
  },
  {
    id: "thailand",
    name: "Thailand",
    tagline: "Tropical beaches & vibrant culture",
    image:
      "https://images.unsplash.com/photo-1528181304800-259b08848526?w=1200&q=80&auto=format&fit=crop",
    cities: ["Bangkok", "Phuket", "Chiang Mai", "Krabi", "Pattaya"],
    description:
      "Explore golden temples, turquoise waters, and bustling night markets across the Land of Smiles.",
    pricePerNight: 65,
    bestTime: "Nov - Apr",
  },
  {
    id: "uk",
    name: "United Kingdom",
    tagline: "Historic cities & rolling countryside",
    image:
      "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?q=80&w=1200&auto=format&fit=crop",
    cities: ["London", "Edinburgh", "Manchester", "Bath", "Liverpool"],
    description:
      "From royal palaces to rugged highlands, the UK offers rich history and diverse landscapes.",
    pricePerNight: 140,
    bestTime: "May - Sep",
  },
  {
    id: "america",
    name: "America",
    tagline: "Iconic cities & natural wonders",
    image:
      "https://images.unsplash.com/photo-1496442226666-8d0d0e62e049?w=1200&q=80&auto=format&fit=crop",
    cities: ["New York", "Los Angeles", "San Francisco", "Miami", "Chicago"],
    description:
      "Road-trip coast to coast, from skyscrapers and Broadway to national parks and sunny beaches.",
    pricePerNight: 150,
    bestTime: "Apr - Oct",
  },
];

export function getCountryById(id) {
  return COUNTRIES.find((c) => c.id === id);
}

export function getCountryImage(countryName) {
  return COUNTRIES.find((c) => c.name === countryName)?.image;
}

export function getPlanImage(plan) {
  if (plan?.image) return plan.image;
  return getCountryImage(plan?.country) || COUNTRIES[0].image;
}

export function searchDestinations(query) {
  const q = query.trim().toLowerCase();
  if (!q) return COUNTRIES;

  return COUNTRIES.filter(
    (country) =>
      country.name.toLowerCase().includes(q) ||
      country.cities.some((city) => city.toLowerCase().includes(q))
  ).map((country) => ({
    ...country,
    cities: country.cities.filter((city) => city.toLowerCase().includes(q)),
    matchedCity: country.cities.find((city) => city.toLowerCase().includes(q)),
  }));
}
