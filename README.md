# Inveslty

**An investment insights and apartment price estimation platform focused on Alexandria, Egypt.**

Inveslty is a web application that brings together apartment price estimation and personalized investment guidance. Users can submit property details to receive an estimated apartment price, or complete an investment profile to receive AI-generated guidance based on the project's local market datasets.

> **Disclaimer:** Inveslty is an academic/personal software project. Its predictions and AI-generated suggestions are informational estimates, not financial, legal, or real-estate advice. They should not be used as the sole basis for a financial decision.

## Features

- **Apartment Price Estimation:** Submit property details such as district, area, rooms, bathrooms, floor, finishing type, view, and year built to receive an estimated price.
- **AI-Powered Investment Guidance:** Complete an investment questionnaire covering investment goals, risk tolerance, time horizon, capital, liquidity, and experience to receive personalized guidance.
- **User Authentication:** Registration and login with MongoDB-backed user accounts and cookie-based sessions.
- **Chat Interface:** A chatbot interface connected to the backend API.
- **Market Data Integration:** Uses local datasets containing current and forecasted prices and information about Alexandria's districts and neighborhoods.

## Screenshots

### Home Page
<img width="1830" height="875" alt="Screenshot 2025-06-11 155428" src="https://github.com/user-attachments/assets/4debd9cc-d151-4535-89cf-cce3625e8215" />

### Investment Questionnaire
<img width="907" height="743" alt="Screenshot 2025-06-15 180708" src="https://github.com/user-attachments/assets/08d22dae-ff41-452c-8b87-367190a0dae2" />

### Investment Results
<img width="575" height="745" alt="Screenshot 2025-06-15 132119" src="https://github.com/user-attachments/assets/f325c638-5f96-438d-9dee-2b2ac917ef42" />

### Apartment Price Estimation
<img width="1497" height="881" alt="Screenshot 2025-06-15 153926" src="https://github.com/user-attachments/assets/554d650d-17bf-46ee-8bc8-6cb653baf29d" />

## Architecture

The project consists of three main components:

| Component | Responsibility | Technologies |
|---|---|---|
| Frontend | User interface, forms, navigation | React, Vite, React Router, Tailwind CSS |
| Backend API | Authentication, database operations, business logic, API integration | Node.js, Express, TypeScript, MongoDB, Mongoose |
| Prediction Service | Apartment price inference | Python, FastAPI, pandas, scikit-learn, joblib, XGBoost |

### Request Flow

```text
React Frontend (Vite)
        |
        v
Node.js / Express API
        |
        +------> MongoDB
        |
        +------> Google Gemini API
        |
        +------> Python FastAPI Service
                       |
                       v
                Trained ML Model
```

**Apartment estimation:** The frontend sends property details to the Express `/predict-apartment` endpoint. The backend forwards the request to the Python `/predict` endpoint, which prepares the features and returns the model prediction.

**Investment guidance:** The frontend submits an investment profile to the authenticated Express endpoint. The backend saves the profile, loads the local market datasets, constructs a prompt, and requests a response from Google's Gemini API.

## Tech Stack

### Frontend
- React 19
- Vite 6
- React Router 7
- Tailwind CSS 4
- Axios
- React Markdown

### Backend
- Node.js
- Express 5
- TypeScript
- MongoDB and Mongoose
- Joi
- Cookie Parser, CORS, and Compression
- Google Generative AI SDK

### Machine Learning
- Python
- FastAPI
- pandas and NumPy
- scikit-learn
- XGBoost
- joblib
- Pydantic

## Repository Structure

```text
investly/
├── backend/
│   ├── data/                 # Market datasets and prompt templates
│   ├── predictor/            # Python prediction service
│   │   ├── main.py
│   │   ├── requirements.txt
│   │   └── Dockerfile
│   ├── src/
│   │   ├── controllers/      # Request handling and application logic
│   │   ├── db/               # Mongoose models and database operations
│   │   ├── helpers/
│   │   ├── middlewares/
│   │   └── router/
│   ├── package.json
│   ├── tsconfig.json
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── config.js         # Single source of truth for the API base URL
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   ├── nginx.conf
│   ├── Dockerfile
│   └── .env.example
├── docker-compose.yml
└── .env.example
```

## Quick Start with Docker (recommended)

The whole stack — MongoDB, the Python prediction service, the Express API, and the nginx-served React build — starts with one command.

### 1. Configure

```bash
cp .env.example .env
```

Open `.env` and set at least `GEMINI_API_KEY`. Every other value has a working default.

### 2. Build and start

```bash
docker compose up --build -d
```

| Service | Address | Notes |
|---|---|---|
| Web app | http://localhost:8080 | nginx serves the SPA and proxies `/api` to the API |
| REST API | http://localhost:9000 | direct access, also exposes `/health` |
| Prediction service | internal (`predictor:8000`) | reached through the API only |
| MongoDB | internal (`mongo:27017`) | data persisted in the `mongo_data` volume |

### 3. Verify

```bash
docker compose ps
curl http://localhost:9000/health
```

### 4. Stop

```bash
docker compose down       # stop the stack
docker compose down -v    # stop and delete the MongoDB volume
```

**How the pieces fit together**

- The browser only talks to port `8080`. nginx forwards `/api/*` to the API container (`/api/auth/login` → `/auth/login`), so every request is same-origin and session cookies work without CORS.
- The frontend bundle is built with `VITE_API_URL=/api`, so no host names are baked into the JavaScript.
- The API reaches the prediction service through `PREDICTOR_API_URL=http://predictor:8000`.
- `COOKIE_SECURE=false` is required while the stack is served over plain HTTP. Set it to `true` behind HTTPS, otherwise the browser drops the session cookie.
- The bundled MongoDB container has no authentication and is **not** meant for public deployments. Set the four `MONGO_*` variables to point the API at MongoDB Atlas instead.

## Getting Started (local development)

The frontend, backend API, MongoDB database, and Python prediction service run as separate processes during local development.

### Prerequisites

- Node.js and npm
- Python with support for the pinned dependencies
- A MongoDB database
- A Google Gemini API key for investment guidance
- The trained apartment price prediction model artifact

### 1. Clone the Repository

```bash
git clone https://github.com/mohamedmodar/Inveslty.git
cd Inveslty
```

### 2. Configure the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend/` directory (copy `backend/.env.example`):

```env
PORT=9000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/investly
PREDICTOR_API_URL=http://127.0.0.1:8000
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

What each variable does:

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `MONGO_URI` | No | `mongodb://127.0.0.1:27017/investly` | Local MongoDB connection string |
| `MONGO_USERNAME` / `MONGO_PASSWORD` / `MONGO_CLUSTER_URL` / `MONGO_DATABASE` | No | — | Set **all four** to use MongoDB Atlas instead of `MONGO_URI` |
| `GEMINI_API_KEY` | For AI features | — | Investment guidance and chatbot |
| `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` | Gemini model id |
| `PREDICTOR_API_URL` | No | `http://localhost:8000` | Python prediction service base URL |
| `CORS_ORIGIN` | No | `http://localhost:5173` | Comma-separated list of allowed browser origins |
| `COOKIE_SECURE` | No | `true` in production | Force the session cookie `Secure` flag on or off |
| `PORT` | No | `9000` | API port |



### 3. Set Up and Run the Python Prediction Service

The Python service is responsible for apartment price predictions using a trained machine learning model.

Open a terminal from the repository root and navigate to the prediction service directory:

```bash
cd backend/predictor
```

**First-time setup:**

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it.

**Windows PowerShell:**

```powershell
.venv\Scripts\Activate.ps1
```

**macOS / Linux:**

```bash
source .venv/bin/activate
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

**Start the prediction service:**

From the `backend/predictor/` directory, with the virtual environment activated, run:

```bash
uvicorn main:app --reload
```

The service will be available at:

- API root: http://127.0.0.1:8000/
- Health check: http://127.0.0.1:8000/health
- Interactive API documentation: http://127.0.0.1:8000/docs

**Required model and data files:**

The prediction service expects the trained model file:

```text
backend/predictor/price_predictor_model.pkl
```

It also loads district reference data from:

```text
backend/data/district_df.csv
```

Make sure both files are available before starting the service.

---

### 4. Start the Node.js Backend

Open a **new terminal** from the repository root:

```bash
cd backend
```

Install dependencies if you haven't already:

```bash
npm install
```

Start the backend:

```bash
npm run start
```

The API runs at:

```text
http://localhost:9000
```

The server starts listening after successfully connecting to MongoDB.

---

### 5. Start the Frontend

Open another **new terminal** from the repository root:

```bash
cd frontend
```

Install dependencies if you haven't already:

```bash
npm install
```

Start the Vite development server:

```bash
npm run dev
```

Vite normally serves the application at:

```text
http://localhost:5173
```

---

### Running the Full Application

To run Inveslty locally, keep the following three services running simultaneously, each in its own terminal:

| Service | Command | Default Address |
|---|---|---|
| Python Prediction Service | `uvicorn main:app --reload` | `http://127.0.0.1:8000` |
| Node.js Backend | `npm run start` | `http://localhost:9000` |
| React Frontend | `npm run dev` | `http://localhost:5173` |

Make sure MongoDB is accessible and the required environment variables are configured before starting the backend.
## Main API Endpoints

The following routes are defined in the current backend code:

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/auth/register` | Register a new user | No |
| POST | `/auth/login` | Authenticate a user | No |
| GET | `/users` | Retrieve users | Yes |
| PATCH | `/users/:id` | Update a user | Yes, owner check |
| DELETE | `/users/:id` | Delete a user | Yes, owner check |
| POST | `/investment-advice` | Save an investment profile and generate guidance | Yes |
| POST | `/predict-apartment` | Forward apartment details to the prediction service | No |
| POST | `/predict` | Proxy a prediction request to the Python service | No |
| POST | `/chatbot` | Chatbot endpoint | No |

The Python prediction service exposes:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API welcome message |
| GET | `/health` | Model and district-data loading status |
| POST | `/predict` | Generate an apartment price estimate |

## Data and Model

- Investment guidance uses local market files in `backend/data/`, including current prices, forecasted prices, area information, neighborhood information, and a prompt template.
- Apartment estimation uses district-level average price-per-meter data from `backend/data/district_df.csv`.
- The Python service loads a trained model artifact using `joblib`.
- Prediction quality depends on the training data, model, and evaluation process. No specific accuracy score is claimed here.

## Development Notes

Inveslty is an ongoing project. Areas for further improvement include:

- Centralized environment-based API configuration for the frontend.
- Stronger authentication and session management.
- More granular authorization and access control.
- Consistent input validation and error handling.
- Automated tests for backend routes and prediction logic.
- Deployment configuration and operational monitoring.

These are development priorities; the project should not be considered production-ready without further review.

## License

The original repository includes an MIT-style license notice attributed to FCDS Graduation Project (2025). Review the repository's licensing and contributor ownership arrangements before redistributing or reusing the project.
