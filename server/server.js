const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "10mb" }));

// Test route
app.get("/", (req, res) => {
  res.json({
    message: "FloraLens backend is running 🌿",
  });
});

// Plant identification route
app.post("/identify", async (req, res) => {
  try {
    const { image } = req.body;

    if (!image) {
      return res.status(400).json({
        error: "No image was provided.",
      });
    }

    const response = await fetch(
      "https://api.plant.id/v3/identification?details=common_names,url,description,taxonomy,edible_parts,propagation_methods,watering",
      {
        method: "POST",
        headers: {
          "Api-Key": process.env.PLANT_ID_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          images: [image],
        }),
      }
    );

    const responseText = await response.text();

console.log("PLANT.ID STATUS:", response.status);
console.log("PLANT.ID RESPONSE:", responseText);

if (!response.ok) {
  return res.status(response.status).json({
    error: responseText,
  });
}

let data;

try {
  data = JSON.parse(responseText);
} catch (parseError) {
  console.error("JSON PARSE ERROR:", parseError);

  return res.status(500).json({
    error: "Plant.id returned an invalid response.",
    details: responseText,
  });
}

res.json(data);
  } catch (error) {
    console.error("SERVER ERROR:", error);

    res.status(500).json({
      error: error.message,
      details: error.cause ? String(error.cause) : null,
    });
  }
});

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`FloraLens backend running on http://localhost:${PORT}`);
});