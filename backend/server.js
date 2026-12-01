
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { supabase } from "./services/supabase.js";
import { generateWithRetry, geminiModel } from "./services/gemini.js";
import recommendationRoutes from "./routes/recommendations.js";
import savedRoutes from "./routes/saved.js";
import historyRoutes from "./routes/history.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/saved", savedRoutes);
app.use("/api/history", historyRoutes);

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "LearnFinder backend is running!"
  });
});

app.get("/api/resources", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("learning_resources")
      .select("id, title, description, url, topic, difficulty, resource_type")
      .order("title");

if (error) {
  console.error("Supabase query error details:", {
    message: error.message,
    code: error.code,
    details: error.details,
    hint: error.hint,
    status: error.status
  });

  return res.status(500).json({
    error: "Could not retrieve learning resources.",
    details: error.message,
    code: error.code
  });
}

    res.json(data);
  } catch (error) {
    console.error("Server error:", error.message);
    res.status(500).json({
      error: "Unexpected server error."
    });
  }
});




app.get("/api/ai-test", async (req, res) => {
  console.log("Gemini test: request received");
  console.log("Gemini model:", geminiModel);

  try {
    const response = await generateWithRetry(
      "Reply with exactly: LearnFinder AI is connected!"
    );

    res.json({
      status: "success",
      message: response.text
    });
  } catch (error) {
    console.error("Gemini test failed:", error.message);

    res.status(503).json({
      error: "Gemini is temporarily unavailable.",
      details: error.message
    });
  }
});



app.listen(PORT, "0.0.0.0", () => {
  console.log(`LearnFinder API running on port ${PORT}`);
});
