import express from "express";
import { supabase } from "../services/supabase.js";

const router = express.Router();

// Retrieve saved resources for a browser user
router.get("/", async (req, res) => {
  try {
    const { userKey } = req.query;

    if (!userKey || typeof userKey !== "string") {
      return res.status(400).json({
        error: "A valid user identifier is required."
      });
    }

    const { data, error } = await supabase
      .from("saved_resources")
      .select(`
        id,
        saved_at,
        resource:learning_resources (
          id,
          title,
          description,
          url,
          topic,
          difficulty,
          resource_type
        )
      `)
      .eq("user_key", userKey)
      .order("saved_at", { ascending: false });

    if (error) throw error;

    res.json(data);
  } catch (error) {
    console.error("Retrieve saved resources error:", error.message);

    res.status(500).json({
      error: "Could not retrieve saved resources."
    });
  }
});

// Save a resource
router.post("/", async (req, res) => {
  try {
    const { userKey, resourceId } = req.body;

    if (
      typeof userKey !== "string" ||
      !userKey ||
      typeof resourceId !== "string" ||
      !resourceId
    ) {
      return res.status(400).json({
        error: "User identifier and resource ID are required."
      });
    }

    const { data, error } = await supabase
      .from("saved_resources")
      .upsert(
        {
          user_key: userKey,
          resource_id: resourceId
        },
        {
          onConflict: "user_key,resource_id"
        }
      )
      .select()
      .single();

    if (error) throw error;

    res.json(data);
  } catch (error) {
    console.error("Save resource error:", error.message);

    res.status(500).json({
      error: "Could not save this resource."
    });
  }
});

// Remove a saved resource
router.delete("/", async (req, res) => {
  try {
    const { userKey, resourceId } = req.body;

    if (
      typeof userKey !== "string" ||
      !userKey ||
      typeof resourceId !== "string" ||
      !resourceId
    ) {
      return res.status(400).json({
        error: "User identifier and resource ID are required."
      });
    }

    const { error } = await supabase
      .from("saved_resources")
      .delete()
      .eq("user_key", userKey)
      .eq("resource_id", resourceId);

    if (error) throw error;

    res.json({ success: true });
  } catch (error) {
    console.error("Remove saved resource error:", error.message);

    res.status(500).json({
      error: "Could not remove this resource."
    });
  }
});

export default router;