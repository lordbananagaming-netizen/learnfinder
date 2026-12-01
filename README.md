# LearnFinder – AI Learning Resource Recommender

**Author:** Jake Forester

**Live Application:** https://learnfinder-tkbf.onrender.com/

**GitHub Repository:** https://github.com/lordbananagaming-netizen/learnfinder

## 1. Application Description

LearnFinder is an AI-powered learning resource recommendation application designed to help college students discover educational resources that match their interests, experience levels, and learning preferences.

Users enter a topic they want to learn, select their experience level and preferred learning format, and optionally provide a learning goal. The application uses Google's Gemini AI to evaluate available educational resources and generate personalized recommendations with explanations.

Users can also save resources for later and revisit previous recommendation searches through the History section.

## 2. Tools, Frameworks, Database, and AI Service

| Technology | Purpose |
|---|---|
| React | Frontend user interface |
| Vite | Frontend development and production builds |
| JavaScript | Application functionality |
| CSS | Application styling |
| Node.js | Backend runtime |
| Express.js | Backend API and routing |
| Supabase (PostgreSQL) | Database and persistent storage |
| Google Gemini API | AI-powered resource recommendations and explanations |
| Render | Frontend and backend hosting |
| GitHub | Source code management and collaboration |

**AI Model:** Gemini 3.5 Flash Lite (`gemini-3.5-flash-lite`).

**Database Tables:**
- `learning_resources` – Stores available educational resources.
- `recommendation_sessions` – Stores users' previous recommendation searches.
- `recommendation_items` – Stores recommended resources and their AI-generated explanations.
- `saved_resources` – Stores resources users have saved.

## 3. Instructions for Running the Application

Note that because the resource database is limited (twenty total resources), only some topics are supported, such as math, python programming, and economics.

### Using the Deployed Application

The easiest way to use LearnFinder is through its deployed website:

https://learnfinder-tkbf.onrender.com/

No local installation or configuration is required to access the deployed application.

### Running Locally

**Requirements:**
- Node.js and npm
- A Supabase project
- A Google Gemini API key

**Step 1: Clone the GitHub Repository**

```bash
git clone [YOUR-GITHUB-REPOSITORY-URL]
cd learnfinder
```

**Step 2: Configure and Start the Backend**

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder:

```env
PORT=5000
SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
SUPABASE_SECRET_KEY=YOUR_SUPABASE_SECRET_KEY
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
GEMINI_MODEL=gemini-3.5-flash-lite
```

Replace the placeholder values with the appropriate credentials. Do not upload this file or its credentials to GitHub.

Start the backend:

```bash
npm start
```

The backend runs at `http://localhost:5000`.

**Step 3: Configure and Start the Frontend**

Open a second terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` folder:

```env
VITE_API_BASE_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL provided by Vite, typically `http://localhost:5173`.

**Step 4: Database Setup**

The `database` folder contains:
- `schema.sql` – Creates the required database tables and relationships.
- `seed.sql` – Populates the database with the initial educational resource catalog.

Run these scripts in the Supabase SQL Editor when setting up a new database.

## 4. Individual Team Member Contributions

This project was completed individually. I (Jake Forester) was responsible for the design, development, integration, testing, and deployment of LearnFinder.

My contributions included:

Designing and developing the React frontend, including the Discover, Saved Resources, and History sections.

Building the Node.js and Express backend and developing the API routes.

Creating and configuring the Supabase PostgreSQL database, including its tables, relationships, and initial educational resource catalog.

Integrating the Google Gemini API to generate personalized learning resource recommendations and AI-generated explanations.

Connecting the frontend, backend, AI service, and database into a complete application workflow.

Implementing persistent recommendation history and saved-resource functionality.

Testing application features, troubleshooting database and API errors, and improving error handling.

Deploying the frontend and backend through Render and verifying that the deployed application functions correctly.

AI coding assistance was also used throughout development to help implement features, troubleshoot problems, and improve the application. I reviewed and tested the resulting code as part of the development process.

## 5. Known Limitations and Unfinished Features

- **No user authentication:** LearnFinder does not currently include user accounts or login functionality. It uses a browser-generated anonymous user key to associate saved resources and recommendation history with a particular browser.
- **Limited resource catalog:** Recommendations are selected from the educational resources currently stored in the Supabase database, which totals twenty resources. The application does not search the entire internet for resources.
- **AI service dependency:** Recommendation generation depends on the availability of the Google Gemini API. Temporary service interruptions or usage limits may affect recommendation requests.
- **Free hosting limitations:** The Render free backend service may temporarily sleep after inactivity, causing the first request to take longer while the service starts. The Supabase free project may also pause after extended inactivity.

The current application successfully supports recommendation generation, AI explanations, saved resources, resource removal, and recommendation history. No additional unfinished core features are currently identified.