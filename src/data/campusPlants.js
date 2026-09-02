// Curated native/conservation data for common Tamil Nadu campus species.
// Plant.id does not provide native status or real conservation data,
// so we cross-reference its identification result against this list.

const campusPlants = [
  {
    commonName: "Neem",
    scientificNames: ["azadirachta indica"],
    nativeStatus: "Native",
    region: "Indian subcontinent",
    conservation: "Least Concern",
    family: "Meliaceae",
    ecologicalNote:
      "Widely used medicinally; supports pollinators and provides shade cover common across Tamil Nadu campuses.",
  },
  {
    commonName: "Peepal Tree",
    scientificNames: ["ficus religiosa"],
    nativeStatus: "Native",
    region: "Indian subcontinent",
    conservation: "Least Concern",
    family: "Moraceae",
    ecologicalNote:
      "Keystone fig species — fruit is a major food source for birds and bats year-round.",
  },
  {
    commonName: "Banyan Tree",
    scientificNames: ["ficus benghalensis"],
    nativeStatus: "Native",
    region: "Indian subcontinent",
    conservation: "Least Concern",
    family: "Moraceae",
    ecologicalNote:
      "India's national tree; aerial roots create habitat structure for numerous bird and insect species.",
  },
  {
    commonName: "Indian Laburnum (Amaltas)",
    scientificNames: ["cassia fistula"],
    nativeStatus: "Native",
    region: "Indian subcontinent, Southeast Asia",
    conservation: "Least Concern",
    family: "Fabaceae",
    ecologicalNote:
      "Kerala's state flower; an important nectar source during its dry-season bloom.",
  },
  {
    commonName: "Champak",
    scientificNames: ["magnolia champaca", "michelia champaca"],
    nativeStatus: "Native",
    region: "South & Southeast Asia",
    conservation: "Least Concern",
    family: "Magnoliaceae",
    ecologicalNote:
      "Fragrant flowers are culturally significant and attract a range of pollinating insects.",
  },
  {
    commonName: "Mango",
    scientificNames: ["mangifera indica"],
    nativeStatus: "Native",
    region: "South Asia",
    conservation: "Data Deficient",
    family: "Anacardiaceae",
    ecologicalNote:
      "Wild mango populations are under-assessed despite the species' cultivation ubiquity — a good talking point on data gaps in conservation.",
  },
  {
    commonName: "Hibiscus",
    scientificNames: ["hibiscus rosa-sinensis"],
    nativeStatus: "Introduced (ornamental)",
    region: "Uncertain origin, widely cultivated in East Asia",
    conservation: "Not Evaluated",
    family: "Malvaceae",
    ecologicalNote:
      "Common ornamental shrub; not native to India but naturalized in gardens and campuses.",
  },
  {
    commonName: "Gulmohar",
    scientificNames: ["delonix regia"],
    nativeStatus: "Introduced (ornamental)",
    region: "Native to Madagascar",
    conservation: "Endangered",
    family: "Fabaceae",
    ecologicalNote:
      "Popular flowering shade tree in India, but wild populations in Madagascar are endangered due to habitat loss — a strong conservation talking point.",
  },
  {
    commonName: "Bougainvillea",
    scientificNames: ["bougainvillea glabra", "bougainvillea spectabilis"],
    nativeStatus: "Introduced (ornamental)",
    region: "Native to South America",
    conservation: "Not Evaluated",
    family: "Nyctaginaceae",
    ecologicalNote:
      "Widely planted for its colorful bracts; naturalized but not part of India's native flora.",
  },
  {
    commonName: "Tamarind",
    scientificNames: ["tamarindus indica"],
    nativeStatus: "Naturalized (long-cultivated)",
    region: "Native to tropical Africa, naturalized across South Asia for centuries",
    conservation: "Least Concern",
    family: "Fabaceae",
    ecologicalNote:
      "So long-cultivated in India it's often mistaken for native; important for food, shade, and soil stabilization.",
  },
];

// Matches a Plant.id scientific name result against the curated list.
// Handles partial/binomial matches loosely so minor Plant.id naming
// variations (e.g. trailing author citations) don't cause a miss.
export function findCampusPlant(scientificName) {
  if (!scientificName) return null;
  const normalized = scientificName.toLowerCase().trim();

  return (
    campusPlants.find((entry) =>
      entry.scientificNames.some(
        (name) => normalized.includes(name) || name.includes(normalized)
      )
    ) || null
  );
}

export default campusPlants;