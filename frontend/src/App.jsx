
import { useEffect, useState } from "react";
import {
  Search,
  BookOpen,
  Bookmark,
  History,
  Sparkles,
  ExternalLink,
  LoaderCircle,
  AlertCircle
} from "lucide-react";
import "./App.css";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

// Give each browser a stable anonymous identifier.
// Actual recommendation data is stored in Supabase.
function getUserKey() {
  let userKey = localStorage.getItem("learnfinder_user_key");

  if (!userKey) {
    userKey = crypto.randomUUID();
    localStorage.setItem("learnfinder_user_key", userKey);
  }

  return userKey;
}

function App() {
  const [topic, setTopic] = useState("");
  const [level, setLevel] = useState("Beginner");
  const [format, setFormat] = useState("Any format");
  const [goal, setGoal] = useState("");

  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [savedResources, setSavedResources] = useState([]);
  const [savingId, setSavingId] = useState(null);
  const [saveMessage, setSaveMessage] = useState("");
  const [activePage, setActivePage] = useState("discover");
  const [savedLoading, setSavedLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [removingId, setRemovingId] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!topic.trim()) {
      setError("Please enter a topic you want to learn.");
      return;
    }

    setLoading(true);
    setError("");
    setRecommendations([]);
    setHasSearched(false);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/recommendations`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            topic: topic.trim(),
            experienceLevel: level,
            learningPreference: format,
            learningGoal: goal.trim(),
            userKey: getUserKey()
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.details ||
          data.error ||
          "Unable to generate recommendations."
        );
      }

      setRecommendations(data.recommendations || []);
      setHasSearched(true);
    } catch (err) {
      console.error("Recommendation request failed:", err);

      setError(
        err.message === "Failed to fetch"
          ? "Could not connect to LearnFinder. Make sure the backend is running."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSave(resourceId) {
  setSavingId(resourceId);
  setSaveMessage("");

    try {
    const response = await fetch(`${API_BASE_URL}/api/saved`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        userKey: getUserKey(),
        resourceId
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Could not save resource.");
    }

    setSavedResources((previous) =>
      previous.some((item) => item.resource?.id === resourceId)
        ? previous
        : [...previous, { resource: recommendations.find(
            (item) => item.id === resourceId
          ) }]
    );

    setSaveMessage("Resource saved successfully!");
  } catch (err) {
    setSaveMessage(err.message);
  } finally {
    setSavingId(null);
  }
}

async function handleRemoveSaved(resourceId) {
  setRemovingId(resourceId);
  setSaveMessage("");

  try {
    const response = await fetch(`${API_BASE_URL}/api/saved`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        userKey: getUserKey(),
        resourceId
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || "Could not remove this resource."
      );
    }

    setSavedResources((previous) =>
      previous.filter(
        (item) => item.resource?.id !== resourceId
      )
    );

    setSaveMessage("Resource removed from your saved resources.");
  } catch (err) {
    setSaveMessage(err.message);
  } finally {
    setRemovingId(null);
  }
}

  async function loadSavedResources() {
  setSavedLoading(true);
  setError("");

  

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/saved?userKey=${encodeURIComponent(getUserKey())}`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || "Could not retrieve saved resources."
      );
    }

    setSavedResources(data);
  } catch (err) {
    setError(err.message);
  } finally {
    setSavedLoading(false);
  }
}

async function loadHistory() {
  setHistoryLoading(true);
  setError("");

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/history?userKey=${encodeURIComponent(getUserKey())}`
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || "Could not retrieve recommendation history."
      );
    }

    setHistory(data);
  } catch (err) {
    setError(err.message);
  } finally {
    setHistoryLoading(false);
  }
}

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <BookOpen size={25} />
          <span>LearnFinder</span>
        </div>

        <nav>
          
        <button
          type="button"
          className={`nav-link ${activePage === "discover" ? "active" : ""}`}
          onClick={() => setActivePage("discover")}
        >
          <Search size={18} /> Discover
        </button>

        <button
          type="button"
          className={`nav-link ${activePage === "saved" ? "active" : ""}`}
          onClick={() => {
            setActivePage("saved");
            loadSavedResources();
          }}
        >
          <Bookmark size={18} /> Saved resources
        </button>

          <button
            type="button"
            className={`nav-link ${activePage === "history" ? "active" : ""}`}
            onClick={() => {
              setActivePage("history");
              loadHistory();
            }}
          >
            <History size={18} /> History
          </button>
        </nav>

        <div className="sidebar-note">
          <Sparkles size={18} />
          <p>
            Find the right resources for your learning journey.
          </p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <span>LEARNING WORKSPACE</span>
          <div className="avatar">S</div>
        </header>

      {activePage === "discover" && (
        <section className="welcome" id="discover">
          <p className="eyebrow">
            YOUR PERSONAL LEARNING GUIDE
          </p>

          <h1>What would you like to learn?</h1>

          <p>
            Tell us about your goals. LearnFinder will help you
            discover resources that match the way you learn.
          </p>
        </section>)}
{activePage === "discover" && (
        <section className="search-panel">
          <form onSubmit={handleSubmit}>
            <label htmlFor="topic">
              What topic interests you?
            </label>

            <input
              id="topic"
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              placeholder="e.g. Psychology, Python, economics..."
              required
            />

            <div className="form-grid">
              <div>
                <label htmlFor="level">
                  Experience level
                </label>

                <select
                  id="level"
                  value={level}
                  onChange={(event) => setLevel(event.target.value)}
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                </select>
              </div>

              <div>
                <label htmlFor="format">
                  Preferred format
                </label>

                <select
                  id="format"
                  value={format}
                  onChange={(event) => setFormat(event.target.value)}
                >
                  <option>Any format</option>
                  <option>Videos</option>
                  <option>Articles</option>
                  <option>Interactive courses</option>
                  <option>Books and notes</option>
                </select>
              </div>
            </div>

            <label htmlFor="goal">
              What do you want to achieve?
            </label>

            <textarea
              id="goal"
              value={goal}
              onChange={(event) => setGoal(event.target.value)}
              placeholder="e.g. Prepare for an exam, build a project, or understand the basics..."
              rows="3"
            />

            <button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <LoaderCircle size={18} className="spinning" />
                  Finding your resources...
                </>
              ) : (
                <>
                  <Sparkles size={18} />
                  Find learning resources
                </>
              )}
            </button>
          </form>
        </section>)}

        {error && (
          <div className="error-message" role="alert">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}
{activePage === "discover" && (
        <section className="results-section" aria-live="polite">
          {loading && (
            <div className="empty-state">
              <LoaderCircle
                size={32}
                className="spinning"
              />
              <h2>Finding your learning resources...</h2>
              <p>
                LearnFinder is searching its resource library
                and asking AI to identify the best matches.
              </p>
            </div>
          )}

          {!loading && !hasSearched && !error && (
            <div className="empty-state">
              <div className="empty-icon">
                <BookOpen size={28} />
              </div>

              <h2>Your recommendations will appear here</h2>

              <p>
                Complete the form above to discover resources
                selected around your learning goals.
              </p>
            </div>
          )}

          {!loading && hasSearched && (
            <>
              <div className="results-heading">
                <p className="eyebrow">YOUR PERSONALIZED RESULTS</p>
                <h2>Recommended learning resources</h2>
                <p>
                  Here are the resources that best match your
                  learning goals for <strong>{topic}</strong>.
                </p>
              </div>

              {recommendations.length === 0 ? (
                <div className="empty-state">
                  <h2>No matching resources found</h2>
                  <p>
                    Try a broader topic or a different learning format.
                  </p>
                </div>
              ) : (
                <div className="recommendation-list">
                  {recommendations.map((resource, index) => (
                    <article
                      className="resource-card"
                      key={resource.id}
                    >
                      <div className="resource-card-header">
                        <span className="resource-rank">
                          #{index + 1} MATCH
                        </span>

                        <span className="resource-type">
                          {resource.resource_type}
                        </span>
                      </div>

                      <h3>{resource.title}</h3>

                      <p className="resource-description">
                        {resource.description}
                      </p>

                      <div className="resource-details">
                        <span>{resource.topic}</span>
                        <span>{resource.difficulty}</span>
                      </div>

                      <div className="ai-explanation">
                        <Sparkles size={17} />
                        <p>
                          {resource.ai_explanation}
                        </p>
                      </div>

                    <div className="resource-actions">
                      <a
                        className="resource-link"
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Explore resource
                        <ExternalLink size={16} />
                      </a>

                      <button
                        type="button"
                        onClick={() => handleSave(resource.id)}
                        disabled={
                          savingId === resource.id ||
                          savedResources.some(
                            (item) => item.resource?.id === resource.id
                          )
                        }
                      >
                        <Bookmark size={16} />
                        {savedResources.some(
                          (item) => item.resource?.id === resource.id
                        )
                          ? "Saved"
                          : savingId === resource.id
                            ? "Saving..."
                            : "Save resource"}
                      </button>
                    </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </section>)}


{activePage === "history" && (
  <section className="results-section" id="history">
    <div className="results-heading">
      <p className="eyebrow">YOUR LEARNING JOURNEY</p>
      <h2>Recommendation History</h2>
      <p>Review your previous searches and the resources LearnFinder recommended.</p>
    </div>

    {historyLoading ? (
      <p>Loading your history...</p>
    ) : history.length === 0 ? (
      <div className="empty-state">
        <History size={28} />
        <h2>No recommendation history yet</h2>
        <p>Your previous searches will appear here.</p>
      </div>
    ) : (
      <div className="recommendation-list">
        {history.map((session) => (
          <article className="resource-card" key={session.id}>
            <span className="resource-type">
              {new Date(session.created_at).toLocaleString()}
            </span>

            <h3>{session.topic}</h3>

            <div className="resource-details">
              <span>{session.experience_level}</span>
              <span>{session.learning_preference}</span>
            </div>

            {session.learning_goal && (
              <p className="resource-description">
                Goal: {session.learning_goal}
              </p>
            )}

            <h4>Recommended resources</h4>

            {session.recommendation_items
              .sort((a, b) => a.rank - b.rank)
              .map((item) => (
                <div key={item.id}>
                  <p>
                    <strong>{item.rank}. {item.resource.title}</strong>
                  </p>

                  <p className="resource-description">
                    {item.ai_explanation}
                  </p>

                  <a
                    className="resource-link"
                    href={item.resource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Explore resource
                    <ExternalLink size={16} />
                  </a>
                </div>
              ))}
          </article>
        ))}
      </div>
    )}
  </section>
)}

          {saveMessage && (
            <p role="status">{saveMessage}</p>
          )}
        {activePage === "saved" && (
          <section className="results-section" id="saved">
            <div className="results-heading">
              <p className="eyebrow">YOUR COLLECTION</p>
              <h2>Saved learning resources</h2>
              <p>Your bookmarked resources are stored in your LearnFinder database.</p>
            </div>

            {savedLoading ? (
              <p>Loading saved resources...</p>
            ) : savedResources.length === 0 ? (
              <div className="empty-state">
                <Bookmark size={28} />
                <h2>No saved resources yet</h2>
                <p>Visit Discover and save a resource to see it here.</p>
              </div>
            ) : (
              <div className="recommendation-list">
                {savedResources.map((item) => {
                  const resource = item.resource;

                  return (
                    <article className="resource-card" key={resource.id}>
                      <span className="resource-type">
                        {resource.resource_type}
                      </span>

                      <h3>{resource.title}</h3>

                      <p className="resource-description">
                        {resource.description}
                      </p>

                      <div className="resource-details">
                        <span>{resource.topic}</span>
                        <span>{resource.difficulty}</span>
                      </div>

                      <div className="resource-actions">
                        <a
                          className="resource-link"
                          href={resource.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Explore resource
                          <ExternalLink size={16} />
                        </a>

                        <button
                          type="button"
                          onClick={() => handleRemoveSaved(resource.id)}
                          disabled={removingId === resource.id}
                        >
                          <Bookmark size={16} />
                          {removingId === resource.id
                            ? "Removing..."
                            : "Remove from Saved"}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
