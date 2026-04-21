# 🔍 Crime Hotspot Predictor

A full-stack, production-ready system that uses **Machine Learning** and **GIS** to detect crime hotspots, predict high-risk areas, and generate optimized patrol routes.

---

## 🏗 Tech Stack

| Layer      | Technology                                    |
|------------|-----------------------------------------------|
| Backend    | FastAPI · SQLAlchemy · PostgreSQL              |
| ML         | Scikit-learn (K-Means, Random Forest)          |
| GIS        | GeoPandas · Shapely · Nominatim (geocoding)   |
| Frontend   | React 18 · Leaflet.js · Chart.js · Zustand    |
| Infra      | Docker · Docker Compose                        |

---

## 🚀 Quick Start (Docker — Recommended)

```bash
# 1. Clone or unzip the project
cd crime-hotspot-predictor

# 2. Copy environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 3. Start all services (DB + API + React)
docker-compose up --build

# 4. Open the app
open http://localhost:3000
```

The API docs are at → **http://localhost:8000/docs**

---

## 💻 Local Development (Without Docker)

### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set environment variables
cp .env.example .env
# Edit .env → set your DATABASE_URL

# Run PostgreSQL (or use a cloud DB)
# e.g. on macOS: brew services start postgresql

# Start the API server
uvicorn app.main:app --reload --port 8000
```

On first startup the server will:
- Create all database tables
- Seed 1,000 synthetic crime records
- Train the Random Forest model

### Frontend

```bash
cd frontend

# Install packages
npm install

# Configure API URL
cp .env.example .env
# REACT_APP_API_URL=http://localhost:8000

# Start dev server
npm start
```

---

## 📡 API Endpoints

| Method | Endpoint                  | Description                        |
|--------|---------------------------|------------------------------------|
| GET    | `/api/crimes`             | List crimes (filterable, paginated)|
| GET    | `/api/crimes/stats`       | Dashboard statistics               |
| GET    | `/api/crimes/heatmap`     | Heatmap data `[lat, lng, weight]`  |
| POST   | `/api/crimes`             | Add a new crime record             |
| POST   | `/api/predict`            | Predict risk at a location         |
| POST   | `/api/predict/train`      | Retrain the Random Forest model    |
| GET    | `/api/hotspots`           | List K-Means detected hotspots     |
| POST   | `/api/hotspots/detect`    | Run clustering on a location       |
| GET    | `/api/patrol`             | List patrol routes                 |
| POST   | `/api/patrol/generate`    | Generate optimized patrol routes   |

Interactive docs → `http://localhost:8000/docs`

---

## 🧠 ML Architecture

```
Raw Crime Data (PostgreSQL)
        │
        ▼
  Preprocessor (pandas)
  • Clean missing values
  • Feature engineering
  • Cyclical time encoding
        │
   ┌────┴────┐
   ▼         ▼
K-Means    Random Forest
Clustering  Classifier
(hotspots) (risk level)
   │         │
   └────┬────┘
        ▼
 Patrol Optimizer
 (TSP nearest-neighbour
  + Dijkstra MST)
        │
        ▼
  FastAPI Response
```

### Features Used by Random Forest
- `latitude`, `longitude`
- `hour_sin`, `hour_cos` (cyclical)
- `month_sin`, `month_cos` (cyclical)
- `day_of_week`, `is_weekend`
- `crime_severity_num`

### K-Means Clustering
- Groups crime coordinates into K clusters
- Assigns risk level (low/medium/high) by quantile
- Saves model to `data/models/kmeans_model.pkl`

### Patrol Route Optimization
- **TSP (Nearest Neighbour)**: greedy, fast for ≤20 stops
- **Dijkstra/Prim MST**: minimum spanning tree traversal

---

## 🎨 UI Flow

```
Landing Page (/)
  └── User enters city name
      └── Geocoded via Nominatim
          └── Redirect to /dashboard
              ├── Map loads with heatmap
              ├── Sidebar: filters + stats + patrol list
              └── Right panel: charts + ML metrics
```

---

## 📁 Project Structure

```
crime-hotspot-predictor/
├── backend/
│   ├── app/
│   │   ├── main.py              ← FastAPI entry point
│   │   ├── config.py            ← Settings from .env
│   │   ├── api/routes/          ← crimes, predictions, hotspots, patrol
│   │   ├── ml/                  ← kmeans, random_forest, patrol_optimizer
│   │   ├── models/              ← SQLAlchemy ORM models
│   │   ├── schemas/             ← Pydantic request/response schemas
│   │   ├── services/            ← Business logic layer
│   │   └── db/                  ← database.py + seed.py
│   └── data/models/             ← saved .pkl model files
└── frontend/
    └── src/
        ├── pages/               ← Landing.jsx, Dashboard.jsx
        ├── components/
        │   ├── Map/             ← MapView, HeatmapLayer, ClusterMarkers, PatrolRoutes
        │   ├── Sidebar/         ← Sidebar, FilterPanel, StatCards
        │   ├── Charts/          ← HourlyChart, CrimeTypeChart, WeeklyTrendChart
        │   └── common/          ← Loader, Badge, Toast
        ├── services/            ← api.js, crimeService.js, predictionService.js
        ├── store/               ← Zustand global state
        └── utils/               ← geoUtils.js, formatters.js
```

---

## 🌍 Environment Variables

### Backend (`backend/.env`)
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/crime_hotspot_db
APP_ENV=development
SECRET_KEY=your-secret-key
DEBUG=True
FRONTEND_URL=http://localhost:3000
MODELS_DIR=data/models
```

### Frontend (`frontend/.env`)
```env
REACT_APP_API_URL=http://localhost:8000
```

---

## 📊 Sample Dataset

The seed script (`app/db/seed.py`) generates **1,000 synthetic crime records** across NYC boroughs with:
- Realistic hotspot clustering around 10 high-density centers
- Weighted crime-type distribution
- Temporal patterns (night hours have higher crime rates)
- Borough and neighborhood labels

To use a real dataset, replace `seed.py` with a CSV importer and map columns to the `Crime` model fields.

---

## 🎓 Portfolio Highlights

- **Modular architecture**: routes → services → models → schemas (no spaghetti)
- **ML pipeline**: preprocessing → training → serialization → inference
- **TSP optimization**: Dijkstra/nearest-neighbour patrol routing
- **Real geocoding**: Nominatim API for free location search
- **Dark GIS dashboard**: Leaflet heatmap + cluster markers + polylines
- **Zustand state management**: reactive filters drive live map updates
- **Docker-ready**: single `docker-compose up` for full stack
