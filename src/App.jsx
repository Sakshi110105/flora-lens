import { useState, useRef, useEffect } from "react";
import "./App.css";
import WebXRAR from "./components/WebXRAR";
import { findCampusPlant } from "./data/campusPlants";

function App() {
  const [discoveryPreviousScreen, setDiscoveryPreviousScreen] = useState("home");
  const [detailsPreviousScreen, setDetailsPreviousScreen] = useState("result");
  const [previousScreen, setPreviousScreen] = useState("home");
  const [screen, setScreen] = useState("home");
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);
  const [selectedDiscovery, setSelectedDiscovery] = useState(null);
  const [identifiedPlant, setIdentifiedPlant] = useState(null);
  const isSensitivePlant = (plant) => {
  const sensitiveStatuses = [
      "Vulnerable",
      "Endangered",
      "Critically Endangered",
    ];

    return sensitiveStatuses.includes(plant?.conservation);
  };
  const [discoveryLocation, setDiscoveryLocation] = useState("");
  const [discoveryDate, setDiscoveryDate] = useState("");
  const [discoveryNotes, setDiscoveryNotes] = useState("");
  const [chatMessages, setChatMessages] = useState([
    {
      sender: "bot",
      text: "Hi! I'm Flora AI 🌿 Ask me anything about plants, biodiversity, or conservation.",
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [arCapability, setArCapability] = useState("checking"); // "checking" | "webxr" | "fallback"
  const [arTapPoint, setArTapPoint] = useState(null);
const [cameraError, setCameraError] = useState(null);
const videoRef = useRef(null);
const streamRef = useRef(null);
  const [discoveries, setDiscoveries] = useState([
  {
    id: 1,
    name: "Neem",
    scientificName: "Azadirachta indica",
    image:
      "https://images.unsplash.com/photo-1599599810694-b5b37304c041",
    status: "Native",
    conservation: "Least Concern",
    location: "Near VIT Campus",
    date: "Today",
    user: "FloraLens User",
  },
  {
    id: 2,
    name: "Hibiscus",
    scientificName: "Hibiscus rosa-sinensis",
    image:
      "https://images.unsplash.com/photo-1597848212624-a19eb35e2651",
    status: "Common",
    conservation: "Not Evaluated",
    location: "Katpadi Area",
    date: "Yesterday",
    user: "FloraLens User",
  },
  {
    id: 3,
    name: "Peepal Tree",
    scientificName: "Ficus religiosa",
    image:
      "https://images.unsplash.com/photo-1497250681960-ef046c08a56e",
    status: "Native",
    conservation: "Least Concern",
    location: "Vellore Region",
    date: "2 days ago",
    user: "FloraLens User",
  },
]);
useEffect(() => {
  if (screen !== "ar") return;

  setArTapPoint(null);
  setCameraError(null);
  setArCapability("checking");

  if (navigator.xr && navigator.xr.isSessionSupported) {
    navigator.xr.isSessionSupported("immersive-ar").then((supported) => {
      setArCapability(supported ? "webxr" : "fallback");
    }).catch(() => setArCapability("fallback"));
  } else {
    setArCapability("fallback");
  }
}, [screen]);
useEffect(() => {
  if (screen === "ar" && arCapability === "fallback") {
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment" }, audio: false })
      .then((stream) => {
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      })
      .catch(() => setCameraError("Camera access is needed for AR mode. Please allow camera permissions."));
  }
  return () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };
}, [screen, arCapability]);
 

  // ================= HOME SCREEN =================

  if (screen === "home") {
    return (
      <div className="app">
        <header className="header">
          <div>
            <h1>🌿 FloraLens</h1>
            <p>Discover • Learn • Protect</p>
          </div>

          <div className="profile-icon">👤</div>
        </header>

        <section className="welcome">
          <h2>Discover the nature around you</h2>
          <p>
            Identify native plants, learn their stories, and help protect
            biodiversity.
          </p>
        </section>

        <section className="scan-card">
          <div className="scan-icon">📷</div>

          <h2>Scan a Plant</h2>

          <p>Use AI to identify plants around you.</p>

          <button
            className="scan-button"
            onClick={() => setScreen("scan")}
          >
            Scan Now →
          </button>
        </section>

       <section
          className="feature-card"
          onClick={() => setScreen("explore")}
        >
          <div className="feature-icon">🌍</div>

          <div>
            <h3>Explore Your Region</h3>
            <p>Discover plants shared by people near you.</p>
          </div>

          <span>→</span>
        </section>
        
        <section
          className="feature-card"
          onClick={() => {
            setPreviousScreen("home");
            setScreen("assistant");
          }}
        >
          <div className="feature-icon">🤖</div>

          <div>
            <h3>Ask Flora AI</h3>
            <p>Your personal botanical assistant.</p>
          </div>

          <span>→</span>
        </section>

        <section
          className="journal"
          onClick={() => setScreen("journal")}
        >
          <div>
            <h3>📖 My Plant Journal</h3>
            <p>Track your discoveries and observations.</p>
          </div>

          <span>→</span>
        </section>

        <nav className="bottom-nav">
          {/* Home */}
          <div
            className={screen === "home" ? "active" : ""}
            onClick={() => setScreen("home")}
          >
            <span>🏠</span>
            <p>Home</p>
          </div>

          {/* Discover */}
          <div
            className={screen === "explore" ? "active" : ""}
            onClick={() => setScreen("explore")}
          >
            <span>🗺️</span>
            <p>Discover</p>
          </div>

          {/* Scan */}
          <div
            className={`nav-scan ${screen === "scan" ? "active" : ""}`}
            onClick={() => setScreen("scan")}
          >
            <span>📷</span>
            <p>Scan</p>
          </div>

          {/* Assistant */}
          <div
            className={screen === "assistant" ? "active" : ""}
            onClick={() => {
              setPreviousScreen("home");
              setScreen("assistant");
            }}
          >
            <span>🤖</span>
            <p>Assistant</p>
          </div>

          {/* Profile */}
          <div
            className={screen === "profile" ? "active" : ""}
            onClick={() => setScreen("profile")}
          >
            <span>👤</span>
            <p>Profile</p>
          </div>

        </nav>

        
      </div>
    );
  }

  // ================= SCAN SCREEN =================

  if (screen === "scan") {
    return (
      <div className="app scan-page">

        <div className="scan-header">
          <button
            className="back-button"
            onClick={() => setScreen("home")}
          >
            ←
          </button>

          <h2>Scan Plant</h2>

          <div className="header-space"></div>
        </div>

        <div className="scan-instructions">
          <h2>Find a Plant 🌿</h2>
          <p>
            Take a clear photo of the plant, leaf, flower, or bark.
          </p>
        </div>

        <div className="camera-box">
          {selectedImage ? (
            <img
              src={selectedImage}
              alt="Selected plant"
              className="preview-image"
            />
          ) : (
            <>
              <div className="camera-placeholder">📷</div>
              <p>Select or capture a plant image</p>
            </>
          )}
        </div>

        <div className="tips-card">
          <h3>💡 Tips for better results</h3>

          <ul>
            <li>Use good lighting</li>
            <li>Keep the plant clearly visible</li>
            <li>Avoid blurry images</li>
            <li>Capture leaves or flowers clearly</li>
          </ul>
        </div>

        <div className="scan-actions">
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            style={{ display: "none" }}
            onChange={(event) => {
              const file = event.target.files[0];

              if (file) {
                setSelectedFile(file);
                setSelectedImage(URL.createObjectURL(file));
              }
            }}
          />

          <button
            className="upload-button"
            onClick={() => fileInputRef.current.click()}
          >
            🖼 Upload Image
          </button>

          <button
            className="capture-button"
            onClick={async () => {
  if (!selectedFile) {
    alert("Please upload a plant image first.");
    return;
  }

  try {
    setScreen("analyzing");

    // Convert image file to Base64
    const base64Image = await new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        const result = reader.result;
        resolve(result.split(",")[1]);
      };

      reader.onerror = reject;
      reader.readAsDataURL(selectedFile);
    });

    // Send image to our backend
    const response = await fetch("http://localhost:5000/identify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image: base64Image,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Identification error:", data);
      alert("Plant identification failed. Please try again.");
      setScreen("scan");
      return;
    }

    console.log("Plant.id result:", data);

    // Check whether the uploaded image is actually a plant
    const isPlant = data.result?.is_plant?.binary;

    if (isPlant === false) {
      alert("This image does not appear to contain a plant.");
      setScreen("scan");
      return;
    }

    // Get the highest-probability identification
    const suggestion = data.result?.classification?.suggestions?.[0];

    if (!suggestion) {
      alert("The AI could not identify this plant.");
      setScreen("scan");
      return;
    }

    const commonNames =
      suggestion.details?.common_names || [];

    const details = suggestion.details || {};

const description =
  details.description?.value ||
  details.wiki_description?.value ||
  "";

const taxonomy = details.taxonomy || {};

const edibleParts = details.edible_parts || [];

const propagationMethods = details.propagation_methods || [];

const watering = details.watering || null;

const campusMatch = findCampusPlant(suggestion.name);

const plantData = {
  name: campusMatch?.commonName || commonNames[0] || suggestion.name,
  scientificName: suggestion.name,

  status: campusMatch ? campusMatch.nativeStatus : "AI identification complete",

  conservation: campusMatch
    ? campusMatch.conservation
    : "Not in campus database yet",

  isCampusSpecies: !!campusMatch,
  ecologicalNote: campusMatch?.ecologicalNote || "",
  region: campusMatch?.region || "",
  
  confidence: `${Math.round(suggestion.probability * 100)}%`,

  // Real information from Plant.id
  description: description,

  taxonomy: taxonomy,

  edibleParts: edibleParts,

  propagationMethods: propagationMethods,

  watering: watering,

  sourceUrl: details.url || "",

  // Keep these temporarily so the existing UI does not break
  habitat: description || "No description available.",
  importance: taxonomy.family
    ? `Family: ${taxonomy.family}`
    : "Not available.",
  traditionalUses: edibleParts.length
    ? `Reported parts: ${edibleParts.join(", ")}`
    : "Not available.",
  interestingFact: propagationMethods.length
    ? `Propagation: ${propagationMethods.join(", ")}`
    : "Not available.",

  image: selectedImage,
};

    setIdentifiedPlant(plantData);
    setScreen("result");
  } catch (error) {
    console.error("Identification failed:", error);
    alert("Something went wrong while identifying the plant.");
    setScreen("scan");
  }
}}
          >
            🌿 Identify Plant
          </button>
        </div>

      </div>
    );
  }

  // ================= ANALYZING SCREEN =================

  if (screen === "analyzing") {
    return (
      <div className="app analyzing-page">
        <div className="analyzing-content">

          <div className="loading-circle">🌿</div>

          <h2>Analyzing your plant...</h2>

          <p>
            Our AI is examining the plant image and looking for possible matches.
          </p>

          <div className="loading-bar">
            <div className="loading-progress"></div>
          </div>

          <div className="analysis-steps">
            <p>✓ Processing image</p>
            <p>✓ Detecting plant features</p>
            <p>⏳ Identifying species...</p>
          </div>

        </div>
      </div>
    );
  }

  // ================= RESULT SCREEN =================

  if (screen === "result") {
    return (
      <div className="app result-page">

        <div className="result-header">
          <button
            className="back-button"
            onClick={() => setScreen("scan")}
          >
            ←
          </button>

          <h2>Plant Identified</h2>

          <div className="header-space"></div>
        </div>

        <div className="result-image-container">
          <img
            src={identifiedPlant?.image || selectedImage}
            alt="Identified plant"
            className="result-image"
          />
        </div>

        <div className="plant-result-info">

          <div className="success-label">
            ✓ Identification Complete
          </div>

          <h1>{identifiedPlant?.name}</h1>

          <p className="scientific-name">
            {identifiedPlant?.scientificName}
          </p>

          <div className="confidence-card">
            <div>
              <p>AI Confidence</p>
              <h2>{identifiedPlant?.confidence}</h2>
            </div>

            <div className="confidence-circle">
              🌿
            </div>
          </div>

          <div className="quick-info">
            <div>
              <span>🌍</span>
              <p>{identifiedPlant?.status}</p>
            </div>

            <div>
              <span>🛡️</span>
              <p>{identifiedPlant?.conservation}</p>
            </div>

            <div>
              <span>🌱</span>
              <p>Medicinal</p>
            </div>
          </div>
        {identifiedPlant?.isCampusSpecies && (
  <div className="campus-species-badge">
    🌿 Recognized campus species — {identifiedPlant.region}
  </div>
)}
          <button 
            className="primary-action" 
            onClick={() => {
              setSelectedDiscovery(identifiedPlant);
              setDetailsPreviousScreen("result");
              setScreen("details");
            }}
          >
            📖 View Plant Details 
          </button>

          <button
            className="ask-flora-button"
             onClick={() => {
              setPreviousScreen("result");
              setScreen("assistant");
            }}
          >
            🤖 Ask Flora AI about this plant
          </button>

          <button
            className="secondary-action"
            onClick={() => setScreen("shareDiscovery")}
          >
            📸 Share Discovery
          </button>

          <button
  className="secondary-action"
  onClick={() => {
    setSelectedDiscovery(identifiedPlant);
    setScreen("ar");
  }}
>
  🥽 Explore in AR
</button>

          

        </div>
      </div>
    );
  }
  // ================= PLANT DETAILS SCREEN =================

if (screen === "details") {
  return (
    <div className="app details-page">

      {/* Header */}
      <div className="details-header">
        <button
          className="back-button"
          onClick={() => setScreen(detailsPreviousScreen)}
        >
          ←
        </button>

        <h2>Plant Details</h2>

        <div className="header-space"></div>
      </div>

      {/* Plant Image */}
      <div className="details-image-container">
        <img
          src={selectedDiscovery?.image || selectedImage}
          alt={selectedDiscovery?.name || "Plant"}
          className="details-image"
        />
      </div>

      {/* Plant Name */}
      <div className="plant-title">
        <h1>{selectedDiscovery?.name || identifiedPlant?.name}</h1>
        <p>
          {selectedDiscovery?.scientificName ||
            identifiedPlant?.scientificName}
        </p>
      </div>

      {/* Tags */}
      {/* Tags */}
      <div className="plant-tags">
        <span>🌿 {selectedDiscovery?.status}</span>
        <span>🛡️ {selectedDiscovery?.conservation}</span>
        {selectedDiscovery?.taxonomy?.family && (
          <span>🌱 {selectedDiscovery.taxonomy.family}</span>
        )}
      </div>

      {/* About */}
      {/* About */}
      <section className="details-section">
        <h3>About the Plant</h3>
        <p>
          {selectedDiscovery?.description ||
            identifiedPlant?.description ||
            "Description information is not currently available."}
        </p>
      </section>

      {/* Habitat */}
      {/* Taxonomy */}
      <section className="details-section">
        <h3>🔬 Taxonomy</h3>

        <p>
          <strong>Kingdom:</strong>{" "}
          {selectedDiscovery?.taxonomy?.kingdom || "Not available"}
        </p>

        <p>
          <strong>Family:</strong>{" "}
          {selectedDiscovery?.taxonomy?.family || "Not available"}
        </p>

        <p>
          <strong>Genus:</strong>{" "}
          {selectedDiscovery?.taxonomy?.genus || "Not available"}
        </p>
      </section>

      {/* Ecological Importance */}
      {/* Watering */}
      <section className="details-section">
        <h3>💧 Watering</h3>
        <p>
          {selectedDiscovery?.watering
            ? `Recommended watering level: ${selectedDiscovery.watering.min} - ${selectedDiscovery.watering.max}`
            : "Watering information is not currently available."}
        </p>
      </section>

      {/* Traditional Uses */}
     {/* Edible Parts */}
      <section className="details-section">
        <h3>🌿 Reported Edible Parts</h3>
        <p>
          {selectedDiscovery?.edibleParts?.length
            ? selectedDiscovery.edibleParts.join(", ")
            : "No edible-parts information is currently available."}
        </p>
      </section>

      {/* Interesting Fact */}
      {/* Propagation */}
      <section className="fact-card">
        <h3>🌱 Propagation Methods</h3>
        <p>
          {selectedDiscovery?.propagationMethods?.length
            ? selectedDiscovery.propagationMethods.join(", ")
            : "Propagation information is not currently available."}
        </p>
      </section>

    </div>
  );
}
// ================= EXPLORE SCREEN =================

if (screen === "explore") {
  return (
    <div className="app explore-page">

      {/* Header */}
      <div className="explore-header">
        <button
          className="back-button"
          onClick={() => setScreen("home")}
        >
          ←
        </button>

        <h2>Explore Discoveries</h2>

        <div className="header-space"></div>
      </div>

      {/* Location */}
      <div className="location-card">
        <div className="location-icon">📍</div>

        <div>
          <p className="location-label">Exploring near</p>
          <h3>Vellore, Tamil Nadu</h3>
        </div>

        <span className="location-arrow">⌄</span>
      </div>

      {/* Search */}
      <div className="search-box">
        🔍
        <input
          type="text"
          placeholder="Search plants..."
        />
      </div>

      {/* Privacy Note */}
      <div className="privacy-note">
        🔒 Locations are shown approximately to protect sensitive plant species.
      </div>

      {/* Section Heading */}
      <div className="discoveries-heading">
        <h3>Recent Discoveries</h3>
        <span>See All</span>
      </div>

            {discoveries.map((plant) => (
        <div
          key={plant.id}
          className="discovery-card"
          onClick={() => {
            setSelectedDiscovery(plant);
             setDiscoveryPreviousScreen("explore");
            setScreen("discoveryDetails");
          }}
        >
          <img src={plant.image} alt={plant.name} />

          <div className="discovery-info">
            <div className="discovery-top">
              <div>
                <h3>{plant.name}</h3>

                <p className="scientific-small">
                  {plant.scientificName}
                </p>
              </div>

              <span
                className={
                  plant.status === "Native"
                    ? "native-badge"
                    : "common-badge"
                }
              >
                {plant.status}
              </span>
            </div>

            <p className="discovery-location">
              📍 {plant.location}
            </p>

            <p className="discovery-user">
              Shared {plant.date}
            </p>
          </div>
        </div>
      ))}

    </div>
  );
}

// ================= AR VIEW SCREEN =================

if (screen === "ar") {
  const arPlant = selectedDiscovery || identifiedPlant;

  if (arCapability === "checking") {
    return (
      <div className="app ar-checking">
        <div className="loading-circle">🌿</div>
        <p>Checking AR capability...</p>
      </div>
    );
  }

  if (arCapability === "webxr") {
    return (
      <WebXRAR
        plant={arPlant}
        onExit={(needsFallback) => {
          if (needsFallback) {
            setArCapability("fallback");
          } else {
            setScreen(previousScreen === "ar" ? "home" : (selectedDiscovery ? "discoveryDetails" : "result"));
          }
        }}
      />
    );
  }

  const handleVideoTap = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setArTapPoint({ x, y });
  };

  return (
    <div className="app ar-page">
      <div className="ar-header">
        <button className="back-button" onClick={() => setScreen(selectedDiscovery ? "discoveryDetails" : "result")}>
          ←
        </button>
        <h2>AR Explorer</h2>
        <div className="header-space"></div>
      </div>

      <div className="ar-camera-container" onClick={handleVideoTap}>
        {cameraError ? (
          <div className="ar-error">
            <div className="ar-error-icon">📷</div>
            <p>{cameraError}</p>
          </div>
        ) : (
          <video ref={videoRef} autoPlay playsInline muted className="ar-video" />
        )}

        {!arTapPoint && !cameraError && (
          <div className="ar-hint">
            <div className="ar-hint-reticle">🎯</div>
            <p>Point at the plant and tap to identify</p>
          </div>
        )}

        {arTapPoint && (
          <>
            <div className="ar-reticle" style={{ left: `${arTapPoint.x}%`, top: `${arTapPoint.y}%` }}>
              <div className="ar-reticle-ring"></div>
              <div className="ar-reticle-dot"></div>
            </div>

            <div
              className="ar-info-card"
              style={{
                left: `${Math.min(arTapPoint.x, 70)}%`,
                top: `${Math.min(arTapPoint.y + 8, 65)}%`,
              }}
            >
              <div className="ar-info-card-header">
                <span className="ar-badge">🌿 AR Scan</span>
              </div>
              <h3>{arPlant?.name || "Unknown Plant"}</h3>
              <p className="ar-scientific">{arPlant?.scientificName}</p>
              <div className="ar-info-rows">
                <div><span>🛡️ Conservation</span><strong>{arPlant?.conservation || "Not evaluated"}</strong></div>
                <div><span>🌍 Status</span><strong>{arPlant?.status || "Unknown"}</strong></div>
                {arPlant?.taxonomy?.family && (
                  <div><span>🔬 Family</span><strong>{arPlant.taxonomy.family}</strong></div>
                )}
              </div>
              <button
                className="ar-details-link"
                onClick={(e) => {
                  e.stopPropagation();
                  setDetailsPreviousScreen("ar");
                  setScreen("details");
                }}
              >
                View Full Details →
              </button>
            </div>
          </>
        )}
      </div>

      <div className="ar-footer">
        <p>🥽 Move your phone to explore the plant in its environment</p>
      </div>
    </div>
  );
}

// ================= DISCOVERY DETAILS SCREEN =================

if (screen === "discoveryDetails" && selectedDiscovery) {
  return (
    <div className="app discovery-details-page">

      <div className="details-header">
      <button
        className="back-button"
        onClick={() => setScreen(discoveryPreviousScreen)}
      >
        ←
      </button>

        <h2>Discovery Details</h2>

        <div className="header-space"></div>
      </div>

      {/* Plant Image */}
      <div className="discovery-detail-image">
        <img
          src={selectedDiscovery.image}
          alt={selectedDiscovery.name}
        />

        <div className="image-overlay">
          🌿 Community Discovery
        </div>
      </div>

      {/* Plant Information */}
      <div className="discovery-detail-title">
        <div>
          <h1>{selectedDiscovery.name}</h1>

          <p>{selectedDiscovery.scientificName}</p>
        </div>

        <span
          className={
            selectedDiscovery.status === "Native"
              ? "native-badge large-badge"
              : "common-badge large-badge"
          }
        >
          {selectedDiscovery.status}
        </span>
      </div>

      {/* Location */}
      <div className="observation-card">
        <div className="observation-icon">📍</div>

        <div>
          <p className="observation-label">
            Approximate Location
          </p>

          <h3>{selectedDiscovery.location}</h3>

          <p className="privacy-small">
            Exact location hidden for privacy
          </p>
        </div>
      </div>

      {/* Discovery Information */}
      <div className="observation-info">

        <div>
          <span>👤</span>

          <div>
            <p className="observation-label">
              Observed by
            </p>

            <h4>{selectedDiscovery.user}</h4>
          </div>
        </div>

        <div>
          <span>📅</span>

          <div>
            <p className="observation-label">
              Observation Date
            </p>

            <h4>{selectedDiscovery.date}</h4>
          </div>
        </div>

      </div>

      {/* About */}
      <section className="details-section">
        <h3>🌿 About this Discovery</h3>

        <p>
          This {selectedDiscovery.name} was identified and shared by a
          FloraLens community member. Community discoveries help document
          biodiversity in different regions.
        </p>
      </section>

      {/* Conservation */}
      <section className="conservation-card">
        <h3>🛡️ Conservation Information</h3>

        <div className="conservation-row">
          <span>Status</span>

          <strong>
            {selectedDiscovery.conservation}
          </strong>
        </div>

        <div className="conservation-row">
          <span>Plant Status</span>

          <strong>
            {selectedDiscovery.status}
          </strong>
        </div>

        <p>
          This discovery contributes to documenting local biodiversity
          without exposing sensitive exact locations.
        </p>
      </section>

      {/* Action */}
      <button
        className="primary-action"
        onClick={() => {
          setDetailsPreviousScreen("discoveryDetails");
          setScreen("details");
        }}
      >
        📖 Learn More About {selectedDiscovery.name}
      </button>

    </div>
  );
}
// ================= SHARE DISCOVERY SCREEN =================

if (screen === "shareDiscovery") {
  return (
    <div className="app share-discovery-page">

      {/* Header */}
      <div className="details-header">
        <button
          className="back-button"
          onClick={() => setScreen("result")}
        >
          ←
        </button>

        <h2>Share Discovery</h2>

        <div className="header-space"></div>
      </div>

      {/* Plant Preview */}
      <div className="share-plant-preview">

        {selectedImage && (
          <img 
            src={identifiedPlant?.image || selectedImage} 
            alt={identifiedPlant?.name || "Plant"} 
          />
        )}

      <div> 
        <h3>{identifiedPlant?.name || "Unknown Plant"}</h3> 
        <p>
          {identifiedPlant?.scientificName || "Scientific name unavailable"}
        </p> 

        <span className="native-badge"> 
          {identifiedPlant?.status || "Unknown"}
        </span> 
      </div>

      </div>

      {/* Information */} 
      <div className="share-info"> 
        🌿 Share your observation to help document local biodiversity. 
      </div> 

      {/* Sensitive Species Warning */}
      {isSensitivePlant(identifiedPlant) && (
        <div className="sensitive-warning">
          <div className="warning-icon">⚠️</div>

          <div>
            <h3>Sensitive Species Protection</h3>
            <p>
              This plant has a sensitive conservation status. To help protect
              it, its exact location will not be publicly displayed.
            </p>
          </div>
        </div>
      )}

      {/* Location */}
      <div className="form-group">
        <label>📍 Approximate Location</label>

        <input
          type="text"
          placeholder="e.g. Near VIT Campus"
          value={discoveryLocation}
          onChange={(e) => setDiscoveryLocation(e.target.value)}
        />

        <p className="form-help">
          Your exact location will not be publicly displayed.
        </p>
      </div>

      {/* Date */}
      <div className="form-group">
        <label>📅 Observation Date</label>

        <input
          type="date"
          value={discoveryDate}
          onChange={(e) => setDiscoveryDate(e.target.value)}
        />

      </div>

      {/* Notes */}
      <div className="form-group">
        <label>📝 Observation Notes (Optional)</label>

        <textarea
          placeholder="Add anything interesting you noticed about this plant..."
          rows="4"
          value={discoveryNotes}
          onChange={(e) => setDiscoveryNotes(e.target.value)}
        />
      </div>

      {/* Privacy */}
      <div className="privacy-setting">
        <div>
          <h4>🔒 Protect exact location</h4>
          <p>
            Only show an approximate region to other users.
          </p>
        </div>

        <input
          type="checkbox"
          defaultChecked
        />
      </div>

      {/* Publish */}
      <button
        className="primary-action"
        onClick={() => {
          const newDiscovery = {
            id: Date.now(),
            name: identifiedPlant?.name || "Unknown Plant",
            scientificName:
              identifiedPlant?.scientificName || "Scientific name unavailable",
            image: identifiedPlant?.image || selectedImage,
            status: identifiedPlant?.status || "Unknown",
            conservation: identifiedPlant?.conservation || "Not Evaluated",
           location: isSensitivePlant(identifiedPlant)
              ? "Sensitive location protected"
              : discoveryLocation || "Vellore Region",
            date: discoveryDate || "Today",
            user: "FloraLens User",
            notes: discoveryNotes,

            habitat: identifiedPlant?.habitat || "",
            importance: identifiedPlant?.importance || "",
            traditionalUses: identifiedPlant?.traditionalUses || "",
            interestingFact: identifiedPlant?.interestingFact || "",
          };

          setDiscoveries([newDiscovery, ...discoveries]);

          alert("Discovery shared successfully! 🌿");

          // Clear form
          setDiscoveryLocation("");
          setDiscoveryDate("");
          setDiscoveryNotes("");

          setScreen("explore");
        }}
      >
        🌍 Publish Discovery
      </button>

    </div>
  );
}
// ================= PLANT JOURNAL SCREEN =================

if (screen === "journal") {
  const userDiscoveries = discoveries.filter(
    (plant) => plant.user === "FloraLens User"
  );

  return (
    <div className="app journal-page">

      {/* Header */}
      <div className="details-header">
        <button
          className="back-button"
          onClick={() => setScreen("home")}
        >
          ←
        </button>

        <h2>My Plant Journal</h2>

        <div className="header-space"></div>
      </div>

      {/* Intro */}
      <div className="journal-intro">
        <div>
          <h2>Your Nature Journey 🌿</h2>
          <p>
            Keep track of the plants you discover and document your
            observations.
          </p>
        </div>

        <div className="journal-count">
          <span>{userDiscoveries.length}</span>
          <small>Discoveries</small>
        </div>
      </div>

      {/* Section Heading */}
      <div className="journal-heading">
        <h3>Recent Discoveries</h3>
      </div>

      {/* Journal Entries */}
      {userDiscoveries.length > 0 ? (
        userDiscoveries.map((plant) => (
          <div
            key={plant.id}
            className="journal-entry"
            onClick={() => {
              setSelectedDiscovery(plant);
              setDiscoveryPreviousScreen("journal");
              setScreen("discoveryDetails");
            }}
          >
            <img
              src={plant.image}
              alt={plant.name}
            />

            <div className="journal-entry-info">
              <h3>{plant.name}</h3>

              <p className="scientific-small">
                {plant.scientificName}
              </p>

              <div className="journal-entry-meta">
                <span>📍 {plant.location}</span>
                <span>📅 {plant.date}</span>
              </div>
            </div>

            <span className="journal-arrow">→</span>
          </div>
        ))
      ) : (
        <div className="empty-journal">
          <div className="empty-journal-icon">🌱</div>

          <h3>No discoveries yet</h3>

          <p>
            Start exploring and scanning plants to build your personal
            plant journal.
          </p>

          <button
            className="primary-action"
            onClick={() => setScreen("scan")}
          >
            📷 Scan Your First Plant
          </button>
        </div>
      )}

    </div>
  );
}
// ================= FLORA AI SCREEN =================
const getFloraResponse = (question) => {
  const lowerQuestion = question.toLowerCase();
    if (
      lowerQuestion.includes("this plant") ||
      lowerQuestion.includes("this tree") ||
      lowerQuestion.includes("current plant") ||
      lowerQuestion.includes("identified plant")
    ) {
      if (identifiedPlant) {
        return `${identifiedPlant.name} (${identifiedPlant.scientificName}) is currently the plant you identified. It is classified as ${identifiedPlant.status} and its conservation status is ${identifiedPlant.conservation}. ${identifiedPlant.importance}`;
      }

      return "You haven't identified a plant yet. Try scanning a plant first, then ask me about it! 🌿";
    }

    if (lowerQuestion.includes("neem")) {
      return "Neem (Azadirachta indica) is a tree widely found in South Asia. It is known for its ecological importance and traditional uses.";
    }

    if (
      lowerQuestion.includes("endangered") ||
      lowerQuestion.includes("conservation")
    ) {
      return "Conservation status helps us understand the risk faced by a species. FloraLens focuses on spreading awareness while protecting sensitive location information.";
    }

    if (
      lowerQuestion.includes("native") ||
      lowerQuestion.includes("india")
    ) {
      return "Native plants naturally occur in a particular region and play an important role in supporting local biodiversity.";
    }

    if (
      lowerQuestion.includes("water") ||
      lowerQuestion.includes("care")
    ) {
      return "Plant care depends on the species. Important factors include sunlight, soil type, watering needs, and local climate.";
    }

    if (
      lowerQuestion.includes("important") ||
      lowerQuestion.includes("importance")
    ) {
      return "Plants are essential for biodiversity and ecosystems. They provide food and habitat for many organisms and play an important role in maintaining ecological balance.";
    }

    return "That's an interesting question! 🌿 FloraLens will soon connect this assistant with a real AI model to provide detailed botanical information.";
  };

  if (screen === "assistant") {
    const handleSendMessage = () => {
    if (!chatInput.trim()) return;

    const userMessage = {
      sender: "user",
      text: chatInput,
    };

    const botResponse = getFloraResponse(chatInput);

    setChatMessages([
      ...chatMessages,
      userMessage,
      {
        sender: "bot",
        text: botResponse,
      },
    ]);

    setChatInput("");
  };

  return (
    <div className="app assistant-page">

      {/* Header */}
      <div className="details-header">
      <button
        className="back-button"
        onClick={() => setScreen(previousScreen)}
      >
        ←
      </button>

        <h2>Ask Flora AI</h2>

        <div className="header-space"></div>
      </div>

      {/* AI Intro */}
      <div className="assistant-intro">
        <div className="assistant-avatar">🌿</div>

        <div>
          <h3>Hello, I'm Flora AI!</h3>
          <p>
            Your botanical companion for learning about plants and nature.
          </p>
        </div>
      </div>

      {/* Suggested Questions */}
      <div className="suggested-questions">
        <p>Try asking:</p>

        <button onClick={() => setChatInput("Tell me about Neem")}>
          Tell me about Neem
        </button>

        <button onClick={() => setChatInput("What is a native plant?")}>
          What is a native plant?
        </button>

        <button onClick={() => setChatInput("Why are plants important?")}>
          Why are plants important?
        </button>

        <button onClick={() => setChatInput("Tell me about this plant")}>
          Tell me about this plant
        </button>

      </div>

      {/* Chat Area */}
      <div className="chat-area">
        {chatMessages.map((message, index) => (
          <div
            key={index}
            className={
              message.sender === "user"
                ? "chat-message user-message"
                : "chat-message bot-message"
            }
          >
            {message.text}
          </div>
        ))}
      </div>

      {/* Chat Input */}
      <div className="chat-input-area">
        <input
          type="text"
          placeholder="Ask Flora AI..."
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleSendMessage();
            }
          }}
        />

        <button onClick={handleSendMessage}>
          ➤
        </button>
      </div>

    </div>
  );
}
// ================= PROFILE SCREEN =================

if (screen === "profile") {
  const userDiscoveries = discoveries.filter(
    (plant) => plant.user === "FloraLens User"
  );

  const nativePlants = userDiscoveries.filter(
    (plant) => plant.status === "Native"
  );

  return (
    <div className="app profile-page">
      {/* Top Header */}
      <div className="details-header">
        <button
          className="back-button"
          onClick={() => setScreen("home")}
        >
          ←
        </button>

        <h2>Profile</h2>

        <div className="header-space"></div>
      </div>
      {/* Profile Header */}
      <div className="profile-header">
        <div className="profile-avatar">👩‍🌾</div>

        <h2>FloraLens Explorer</h2>
        <p>Exploring nature, one plant at a time 🌿</p>
      </div>

      {/* Statistics */}
      <div className="profile-stats">

        <div className="stat-card">
          <span>{userDiscoveries.length}</span>
          <p>Discoveries</p>
        </div>

        <div className="stat-card">
          <span>{discoveries.length}</span>
          <p>Plants Explored</p>
        </div>

        <div className="stat-card">
          <span>{nativePlants.length}</span>
          <p>Native Plants</p>
        </div>

      </div>

      {/* Profile Menu */}
      <div className="profile-menu">

        <div
          className="profile-menu-item"
          onClick={() => setScreen("journal")}
        >
          <span className="profile-menu-icon">📖</span>

          <div>
            <h3>My Plant Journal</h3>
            <p>View your discoveries and observations</p>
          </div>

          <span className="profile-arrow">→</span>
        </div>

        <div className="profile-menu-item">
          <span className="profile-menu-icon">🌿</span>

          <div>
            <h3>My Contributions</h3>
            <p>See your impact on the community</p>
          </div>

          <span className="profile-arrow">→</span>
        </div>

        <div className="profile-menu-item">
          <span className="profile-menu-icon">⚙️</span>

          <div>
            <h3>Settings</h3>
            <p>Manage your FloraLens preferences</p>
          </div>

          <span className="profile-arrow">→</span>
        </div>

      </div>

      {/* Contribution Card */}
      <div className="contribution-card">
        <span className="contribution-icon">🌍</span>

        <div>
          <h3>Every discovery matters</h3>
          <p>
            Your observations help build awareness about local biodiversity.
          </p>
        </div>
      </div>

    </div>
  );
}
  return null;
}

export default App;