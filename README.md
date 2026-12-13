# 🌆 AI Virtual City Lab

[![CI/CD](https://github.com/Ravisudo/AI-Virtual-City-Lab/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/Ravisudo/AI-Virtual-City-Lab/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

> **AI-powered digital twin simulation platform** for urban planning — generate, simulate, and optimise entire virtual cities using AI, reinforcement learning, and procedural generation.

---

## 🚀 Features

| Module | Description |
|--------|-------------|
| 🌐 **AI City Generator** | Procedurally generate cities with roads, districts, utilities & transport |
| 🚗 **Transport Simulation** | Cars, buses, metro, bikes with RL traffic optimisation & congestion heatmaps |
| ⚡ **Energy Grid Sim** | Solar, wind, nuclear, coal — with stability scoring & CO₂ tracking |
| 🌪️ **Disaster Response** | Earthquake, flood, fire, cyclone, pandemic — damage zones & evacuation routes |
| 🏙️ **Urban Planning Sandbox** | Real-time city editing (roads, parks, hospitals, schools, power plants) |
| 🧠 **AI Policy Advisor** | ML-powered policy recommendations with ROI & confidence scores |

---

## 📁 Project Structure

```
AI city Planner/
├── frontend/               # Next.js 14 + Tailwind CSS + Framer Motion
│   ├── pages/              # Landing, Dashboard, City View, Simulation, Analytics, Policy, Account
│   ├── components/         # Navbar, Sidebar, StatsCard, CityHeroCanvas, etc.
│   ├── styles/             # globals.css — futuristic neon design system
│   └── Dockerfile
│
├── backend/                # Python FastAPI microservice
│   ├── main.py             # App entry point
│   ├── api/routers/        # auth, cities, simulations, analytics, policy
│   ├── services/           # city_generator, transport_sim, energy_sim, disaster_sim
│   ├── requirements.txt
│   └── Dockerfile
│
├── database/
│   └── schema.sql          # PostgreSQL + PostGIS schema
│
├── .github/workflows/
│   └── ci-cd.yml           # GitHub Actions CI/CD → AWS EKS
│
└── docker-compose.yml      # Full stack: frontend + backend + postgres + redis
```

---

## ⚙️ Getting Started

### Prerequisites
- **Node.js** 20+
- **Python** 3.11+
- **Docker** & **Docker Compose** (optional but recommended)

### 🖥️ Frontend (Local Dev)

```bash
cd "AI city Planner/frontend"
npm install
npm run dev
# → http://localhost:3000
```

### 🐍 Backend (Local Dev)

```bash
cd "AI city Planner/backend"
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
# → http://localhost:8000/docs  (Swagger UI)
```

### 🐳 Full Stack with Docker

```bash
cd "AI city Planner"
docker-compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API Docs (Swagger) | http://localhost:8000/docs |
| PostgreSQL | localhost:5432 |
| Redis | localhost:6379 |

---

## 🔌 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Create account |
| POST | `/auth/login` | Get JWT token |
| POST | `/cities/` | Generate AI city |
| GET | `/cities/` | List cities |
| GET | `/cities/{id}` | Get city detail |
| POST | `/simulations/` | Start simulation |
| GET | `/simulations/{id}` | Poll simulation status |
| GET | `/analytics/overview/{city_id}` | City KPIs |
| GET | `/analytics/traffic/{city_id}` | 24h traffic data |
| GET | `/analytics/energy/{city_id}` | Monthly energy data |
| GET | `/policy/recommendations/{city_id}` | AI policy list |
| POST | `/policy/adopt` | Adopt a policy |

Full interactive documentation available at `/docs` when backend is running.

---

## 🗄️ Database Schema

9 PostgreSQL tables (with PostGIS for spatial data):

`users` · `cities` · `districts` · `roads` · `buildings` · `transport_nodes` · `energy_grids` · `simulations` · `simulation_results` · `adopted_policies`

```bash
# Apply schema
psql -U citylab -d citylab -f database/schema.sql
```

---

## 🛠️ Tech Stack

**Frontend:** Next.js 14 · Tailwind CSS · Framer Motion · Recharts · Three.js (via @react-three)  
**Backend:** Python FastAPI · SQLAlchemy · Asyncpg · Jose JWT · Passlib  
**AI/Simulation:** NumPy · NetworkX · PyTorch · Scikit-learn  
**Database:** PostgreSQL + PostGIS · Redis  
**DevOps:** Docker · GitHub Actions · AWS EKS · Kubernetes  

---

## 👥 User Roles

| Role | Access |
|------|--------|
| Guest | View public simulations |
| Registered User | Create & run 50 sims/month |
| Researcher | Advanced AI tools, exports, 200/month |
| Government Planner | Policy tools, collaboration, unlimited |
| Admin | Full platform control |

---

## 🚢 Deployment (AWS)

```bash
# Push to main branch → CI/CD auto-deploys via GitHub Actions → AWS EKS
git push origin main
```

Required GitHub Secrets: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `JWT_SECRET`

---

## 🗺️ Data Sources & Legal Compliance

This project generates procedurally modeled cities but also supports importing real-world regions.
Real city data uses [OpenStreetMap](https://www.openstreetmap.org) via the Overpass API and OSMnx.

**Data provided by OpenStreetMap contributors under the Open Database License (ODbL).**
For more information, please visit the [OpenStreetMap Copyright page](https://www.openstreetmap.org/copyright).

---

## 📄 License

MIT — © 2026 AI Virtual City Lab
---

## 👤 Author & Connect

**Ravi Kumar** — AI / ML Engineer & Data Analyst  
- **GitHub:** [@Ravisudo](https://github.com/Ravisudo)
- **LinkedIn:** [linkedin.com/in/ravi-kumar-1217b8321](https://www.linkedin.com/in/ravi-kumar-1217b8321/)
- **Email:** raviyadav96440@gmail.com
