
import express from "express";
import { supabase } from "../services/supabase.js";

const router = express.Router();

// Retrieve previous recommendation sessions
router.get("/", async (req, res) => {
  try {
    const { userKey } = req.query;

    if (!userKey || typeof userKey !== "string") {
      return res.status(400).json({
        error: "A valid user identifier is required."
      });
    }

    const { data, error } = await supabase
      .from("recommendation_sessions")
      .select(`
        id,
        topic,
        experience_level,
        learning_preference,
        learning_goal,
        created_at,
        recommendation_items (
          id,
          rank,
          ai_explanation,
          resource:learning_resources (
            id,
            title,
            description,
            url,
            topic,
            difficulty,
            resource_type
          )
        )
      `)
      .eq("user_key", userKey)
      .order("created_at", { ascending: false });

    if (error) throw error;

    res.json(data);
  } catch (error) {
    console.error("History retrieval error:", error.message);

    res.status(500).json({
      error: "Could not retrieve recommendation history."
    });
  }
});

export default router;
