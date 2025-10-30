const express = require("express");
const axios = require("axios");
const multer = require("multer");
const cors = require("cors");
const bodyParser = require("body-parser");
const cron = require("node-cron");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));

const upload = multer({ dest: "uploads/" });

// Temporary farmer data store
let farmers = [];

// ✅ Farmer registration
app.post("/register", (req, res) => {
  const { name, location, phone } = req.body;
  farmers.push({ name, location, phone });
  res.json({ message: "Farmer registered successfully!" });
});

// ✅ Crop recommendation (simple logic)
app.post("/crop", (req, res) => {
  const { soilPH } = req.body;
  let crop =
    soilPH < 6 ? "Rice" : soilPH <= 7 ? "Wheat" : "Maize";
  res.json({ recommendedCrop: crop });
});

// ✅ Fertilizer and pesticide recommendation
app.post("/advice", (req, res) => {
  const { crop } = req.body;
  const data = {
    Rice: { fertilizer: "Urea", pesticide: "Tricyclazole" },
    Wheat: { fertilizer: "DAP", pesticide: "Chlorpyrifos" },
    Maize: { fertilizer: "MOP", pesticide: "Carbaryl" },
  };
  res.json(data[crop] || { message: "No data available" });
});

// ✅ Weather alert (using OpenWeatherMap)
app.get("/weather/:city", async (req, res) => {
  const city = req.params.city;
  const apiKey = process.env.OPENWEATHER_KEY;
  try {
    const { data } = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
    );
    res.json({
      city: data.name,
      temp: data.main.temp,
      condition: data.weather[0].description,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch weather" });
  }
});

// ✅ Pest or disease image upload
app.post("/upload", upload.single("pestImage"), (req, res) => {
  res.json({
    message: "Image uploaded successfully!",
    prediction: "Possible leaf pest detected (sample AI logic)",
  });
});

// ✅ Irrigation scheduler (runs every minute for demo)
cron.schedule("* * * * *", () => {
  console.log("⏰ Checking soil moisture and scheduling irrigation...");
});

// ✅ Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
