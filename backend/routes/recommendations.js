
import express from "express";
import { supabase } from "../services/supabase.js";
import { generateWithRetry } from "../services/gemini.js";

const router = express.Router();

router.post("/", async (req, res) => {
  let sessionId = null;

  try {
    const {
      topic,
      experienceLevel,
      learningPreference,
      learningGoal,
      userKey
    } = req.body;

    // Validate the information received from React.
    if (
      !topic?.trim() ||
      !experienceLevel ||
      !learningPreference ||
      !userKey
    ) {
      return res.status(400).json({
        error: "Missing required recommendation information."
      });
    }

    if (
      typeof userKey !== "string" ||
      userKey.length > 100
    ) {
      return res.status(400).json({
        error: "Invalid user identifier."
      });
    }

    // 1. Retrieve the resource catalog from Supabase.
    const { data: resources, error: resourceError } =
      await supabase
        .from("learning_resources")
        .select(
          "id, title, description, url, topic, difficulty, resource_type"
        );

    if (resourceError) {
      throw resourceError;
    }

    if (!resources || resources.length === 0) {
      return res.status(404).json({
        error: "No learning resources are currently available."
      });
    }

    // 2. Give Gemini the actual database records.
    const resourceCatalog = resources.map(resource => ({
      id: resource.id,
      title: resource.title,
      description: resource.description,
      topic: resource.topic,
      difficulty: resource.difficulty,
      resource_type: resource.resource_type
    }));

    const prompt = `
You are LearnFinder, an educational resource recommendation assistant.

A college student provided these preferences:

Topic: ${topic.trim()}
Experience level: ${experienceLevel}
Preferred format: ${learningPreference}
Learning goal: ${learningGoal?.trim() || "General understanding"}

Here is the complete catalog of available learning resources:

${JSON.stringify(resourceCatalog)}

Choose up to 5 resources that best match the student's needs.

Consider:
- Relevance to the requested topic
- Appropriate difficulty
- Preferred learning format
- The student's learning goal

Only choose resource IDs that appear in the supplied catalog.
Do not invent resources, titles, IDs, or URLs.
Do not repeat an ID.

Return valid JSON in exactly this structure:

{
  "recommendations": [
    {
      "id": "exact-database-resource-id",
      "explanation": "A short explanation of why this resource matches the student."
    }
  ]
}
`;

    // 3. Ask Gemini to rank and explain the resources.
    const aiResponse = await generateWithRetry(prompt, {
      maxOutputTokens: 1200,
      responseMimeType: "application/json"
    });

    const aiResult = JSON.parse(aiResponse.text);

    if (!Array.isArray(aiResult.recommendations)) {
      throw new Error("Gemini returned an invalid recommendation format.");
    }

    // 4. Validate every selected ID against the database catalog.
    const resourceMap = new Map(
      resources.map(resource => [resource.id, resource])
    );

    const selected = [];
    const usedIds = new Set();

    for (const item of aiResult.recommendations) {
      if (
        !item.id ||
        !resourceMap.has(item.id) ||
        usedIds.has(item.id)
      ) {
        continue;
      }

      usedIds.add(item.id);

      selected.push({
        resource: resourceMap.get(item.id),
        explanation:
          typeof item.explanation === "string"
            ? item.explanation
            : "Recommended based on your learning preferences."
      });

      if (selected.length === 5) break;
    }

    if (selected.length === 0) {
      throw new Error("AI did not select any valid database resources.");
    }

    // 5. Save the student's recommendation session.
    const { data: session, error: sessionError } =
      await supabase
        .from("recommendation_sessions")
        .insert({
          user_key: userKey,
          topic: topic.trim(),
          experience_level: experienceLevel,
          learning_preference: learningPreference,
          learning_goal: learningGoal?.trim() || ""
        })
        .select("id")
        .single();

    if (sessionError) {
      throw sessionError;
    }

    sessionId = session.id;

    // 6. Save the individual recommended resources.
    const recommendationRows = selected.map((item, index) => ({
      session_id: sessionId,
      resource_id: item.resource.id,
      rank: index + 1,
      ai_explanation: item.explanation
    }));

    const { error: insertError } = await supabase
      .from("recommendation_items")
      .insert(recommendationRows);

    if (insertError) {
      throw insertError;
    }

    // 7. Return the real database records to React.
    const recommendations = selected.map((item, index) => ({
      ...item.resource,
      rank: index + 1,
      ai_explanation: item.explanation
    }));

    res.json({
      sessionId,
      recommendations
    });

  } catch (error) {
    console.error("Recommendation error:", error.message);

    // Remove an incomplete session if saving its items failed.
    if (sessionId) {
      const { error: cleanupError } = await supabase
        .from("recommendation_sessions")
        .delete()
        .eq("id", sessionId);

      if (cleanupError) {
        console.error(
          "Session cleanup failed:",
          cleanupError.message
        );
      }
    }

    const status =
      error.status === 503 || error.status === 429
        ? 503
        : 500;

    res.status(status).json({
      error: "Could not generate recommendations.",
      details: error.message
    });
  }
});

export default router;
