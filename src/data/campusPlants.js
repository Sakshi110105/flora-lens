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
    commonName: "Scarlet Jungleflame",
    scientificNames: ["ixora coccinea"],
    nativeStatus: "Native",
    region: "South India, Sri Lanka",
    conservation: "Not Evaluated",
    family: "Rubiaceae",
    ecologicalNote:
      "A true native flowering shrub of South India; its clustered red blooms are an important nectar source for butterflies and sunbirds.",
  },
  {
    commonName: "Little Lady Palm",
    scientificNames: ["rhapis excelsa"],
    nativeStatus: "Introduced (ornamental)",
    region: "Native to southern China and Taiwan",
    conservation: "Not Evaluated",
    family: "Arecaceae",
    ecologicalNote:
      "A slow-growing, clustering palm popular for shaded landscaping and indoor use; not part of India's native flora.",
  },
  {
    commonName: "Spider Plant",
    scientificNames: ["chlorophytum comosum"],
    nativeStatus: "Introduced (ornamental)",
    region: "Native to tropical and southern Africa",
    conservation: "Not Evaluated",
    family: "Asparagaceae",
    ecologicalNote:
      "A hardy, easy-to-propagate houseplant known for air-purifying qualities; commonly grown on campuses but not native to India.",
  },
  {
    commonName: "Singapore Graveyard Flower",
    scientificNames: ["plumeria obtusa"],
    nativeStatus: "Introduced (ornamental)",
    region: "Native to the Caribbean and Central America",
    conservation: "Not Evaluated",
    family: "Apocynaceae",
    ecologicalNote:
      "Also called Singapore plumeria; commonly planted near temples and graveyards in India for its fragrant white flowers, but not native to South Asia.",
  },
  {
    commonName: "Cape Jasmine",
    scientificNames: ["gardenia jasminoides"],
    nativeStatus: "Introduced (ornamental)",
    region: "Native to China, Japan, Taiwan, and Vietnam",
    conservation: "Not Evaluated",
    family: "Rubiaceae",
    ecologicalNote:
      "Prized for its heavily scented white flowers; a common garden shrub in India despite the misleading 'Cape' name — it is not native to Africa.",
  },
  {
    commonName: "Lantana",
    scientificNames: ["lantana camara", "lantana aculeata"],
    nativeStatus: "Invasive (introduced)",
    region: "Native to Central and South America",
    conservation: "Not Evaluated (widespread invasive)",
    family: "Verbenaceae",
    ecologicalNote:
      "One of the world's most aggressive invasive plants — it outcompetes native undergrowth and disrupts forest regeneration across India, making it a key conservation talking point about threats to native ecosystems.",
  },
  {
    commonName: "St. Thomas Tree",
    scientificNames: ["ipomoea carnea", "ipomoea fistulosa"],
    nativeStatus: "Invasive (introduced)",
    region: "Native to tropical South America",
    conservation: "Not Evaluated (widespread invasive)",
    family: "Convolvulaceae",
    ecologicalNote:
      "Locally called 'Besharam'; a fast-spreading shrub with pink trumpet flowers that chokes riverbanks, wastelands, and roadsides across India, crowding out native vegetation.",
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