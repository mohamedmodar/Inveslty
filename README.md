# Inveslty

**An Investment Insights and Apartment Price Estimation Platform Focused on Alexandria, Egypt.**

Inveslty is a web application that brings together apartment price estimation and personalized investment guidance. Users can submit property details to receive an estimated apartment price, or complete an investment profile to receive AI-generated guidance based on the project's local market datasets.

> **Disclaimer:** Inveslty is an academic/personal software project. Its predictions and AI-generated suggestions are informational estimates, not financial, legal, or real-estate advice. They should not be used as the sole basis for a financial decision.

## Screenshots

### Home Page

<img width="1830" height="875" alt="Screenshot 2025-06-11 155428" src="https://github.com/user-attachments/assets/4debd9cc-d151-4535-89cf-cce3625e8215" />

### Investment Questionnaire

<img width="907" height="743" alt="Screenshot 2025-06-15 180708" src="https://github.com/user-attachments/assets/08d22dae-ff41-452c-8b87-367190a0dae2" />

### Investment Results

<img width="575" height="745" alt="Screenshot 2025-06-15 132119" src="https://github.com/user-attachments/assets/f325c638-5f96-438d-9dee-2b2ac917ef42" />

### Apartment Price Estimation

<img width="1497" height="881" alt="Screenshot 2025-06-15 153926" src="https://github.com/user-attachments/assets/554d650d-17bf-46ee-8bc8-6cb653baf29d" />

## Features

- **Apartment Price Estimation:** Submit property details such as district, area, rooms, bathrooms, floor, finishing type, view, and year built to receive an estimated price.
- **AI-Powered Investment Guidance:** Complete an investment questionnaire covering investment goals, risk tolerance, time horizon, capital, liquidity, and experience to receive personalized guidance.
- **User Authentication:** Registration and login with MongoDB-backed user accounts and cookie-based sessions.
- **Chat Interface:** A chatbot interface connected to the backend API and Google Gemini.
- **Market Data Integration:** Uses local datasets containing current and forecasted prices and information about Alexandria's districts and neighborhoods.

## Architecture

Inveslty uses a service-oriented architecture with three application components and a MongoDB database.

| Component | Responsibility | Technologies |
|---|---|---|
| Frontend | User interface, forms, navigation | React, Vite, React Router, Tailwind CSS |
| Backend API | Authentication, database operations, business logic, API integration | Node.js, Express, TypeScript, MongoDB, Mongoose |
| Prediction Service | Apartment price inference | Python, FastAPI, pandas, scikit-learn, joblib, XGBoost |
| Database | Persistent application data | MongoDB |

### Request Flow

```text
                 React Frontend
                  (React + Vite)
                       |
                       v
                Node.js / Express
                    Backend
                       |
          +------------+------------+
          |            |            |
          v            v            v
       MongoDB    Google Gemini   Python FastAPI
                                    Predictor
                                        |
                                        v
                                  Trained ML Model
```

**Apartment estimation:** The frontend sends property details to the Express `/predict-apartment` endpoint. The backend forwards the request to the Python `/predict` endpoint, which prepares the features and returns the model prediction.

**Investment guidance:** The frontend submits an investment profile to the authenticated Express endpoint. The backend saves the profile, loads the local market datasets, constructs a prompt, and requests a response from Google's Gemini API.

**Chatbot:** The frontend sends chat requests to the backend, which integrates with Google's Gemini API to generate responses.

### Machine Learning Model Loading

The Python prediction service loads the trained model and district reference data during application startup using FastAPI's startup lifecycle.

This keeps the model and district lookup data in memory, avoiding repeated disk reads and model deserialization for every prediction request.

## Tech Stack

### Frontend

- React 19
- Vite 6
- React Router 7
- Tailwind CSS 4
- Axios
- React Markdown
- Nginx (Docker production serving)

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

### DevOps and Infrastructure

- Docker
- Docker Compose
- Nginx
- Multi-stage Docker builds
- Docker bridge networking
- Persistent Docker volumes
- Container health checks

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

## Quick Start with Docker (Recommended)

The entire application stack is containerized and orchestrated using Docker Compose.

A single command builds and starts MongoDB, the Python prediction service, the Express API, and the React frontend served through Nginx.

### Prerequisites

- Docker Desktop
- Docker Compose
- A Google Gemini API key for AI-powered features

### 1. Clone the Repository

```bash
git clone https://github.com/mohamedmodar/Inveslty.git
cd Inveslty
```

### 2. Configure Environment Variables

Create the root environment file:

```bash
cp .env.example .env
```

Open `.env` and configure your Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite

FRONTEND_PORT=8080
BACKEND_PORT=9000

CORS_ORIGIN=http://localhost:8080
COOKIE_SECURE=false
```

The remaining values have defaults defined in the Compose configuration.

**Important:** Never commit your actual `.env` file or expose API credentials.

### 3. Build and Start the Application

```bash
docker compose up --build -d
```

Docker Compose builds the required images and starts all services in detached mode.

### 4. Verify Running Services

```bash
docker compose ps
```

All four services should be running:

| Service | Container Address | Host Access |
|---|---|---|
| Frontend | `frontend:80` | http://localhost:8080 |
| Backend | `backend:9000` | http://localhost:9000 |
| Predictor | `predictor:8000` | Internal Docker network |
| MongoDB | `mongo:27017` | Internal Docker network |

Check the backend health endpoint:

```bash
curl http://localhost:9000/health
```

The Python prediction service also exposes:

```text
http://localhost:8000/health
```

It is internal to the Docker network by default, so access it through the backend or by executing a request inside the container.

### 5. Open the Application

Visit:

http://localhost:8080

The React application is served by Nginx, and API requests are forwarded to the backend through the same origin.

### Docker Architecture and Configuration

The Docker setup consists of four services:

**1. MongoDB**

- Uses the official `mongo:7` image.
- Stores database files in a named volume called `mongo_data`.
- Includes a health check using `mongosh` to verify database availability.

**2. Predictor**

- Uses a dedicated Python Docker image.
- Installs the prediction service dependencies.
- Loads the trained model and district dataset.
- Communicates with the backend through the internal Docker network.

**3. Backend**

- Uses a multi-stage Node.js Docker build.
- Installs dependencies using `npm ci`.
- Compiles TypeScript into JavaScript.
- Excludes development dependencies from the runtime image.
- Runs using the unprivileged `node` user.
- Waits for MongoDB to become healthy before starting.

**4. Frontend**

- Uses a multi-stage Docker build.
- Builds the React application into static assets.
- Serves the production build through Nginx.
- Proxies API requests to the backend.
- Enables gzip compression and caching for hashed static assets.

### Internal Service Communication

Docker Compose creates a dedicated bridge network named `investly`.

Services communicate using their Compose service names rather than host machine addresses.

For example, the backend uses:

```env
MONGO_URI=mongodb://mongo:27017/investly
PREDICTOR_API_URL=http://predictor:8000
```

These addresses work inside the Docker network. They are not intended to be used directly by the browser.

### Nginx Reverse Proxy

The frontend is configured to use:

```env
VITE_API_URL=/api
```

Nginx forwards requests from `/api/` to the backend container:

```text
Browser
   |
   v
http://localhost:8080/api/auth/login
   |
   v
Nginx
   |
   v
http://backend:9000/auth/login
```

This same-origin setup avoids requiring browser CORS access for normal frontend requests and allows session cookies to work through the reverse proxy.

Nginx also:

- Serves the React single-page application.
- Redirects unknown frontend routes to `index.html`.
- Enables gzip compression.
- Applies long-term caching to hashed static assets.

### Persistent Database Storage

MongoDB data is stored in a named Docker volume:

```yaml
volumes:
  mongo_data:
```

Recreating containers does not automatically remove the database volume.

**Warning:** The following command deletes the Compose-managed volumes, including the MongoDB data volume:

```bash
docker compose down -v
```

Use it only when you intentionally want to delete the stored database data.

### Useful Docker Commands

| Command | Description |
|---|---|
| `docker compose up -d` | Start services in the background |
| `docker compose up --build -d` | Build images and start services |
| `docker compose ps` | Check service status |
| `docker compose logs -f` | Follow logs from all services |
| `docker compose logs -f backend` | Follow backend logs |
| `docker compose logs -f predictor` | Follow prediction service logs |
| `docker compose restart backend` | Restart the backend |
| `docker compose up -d --build predictor` | Rebuild and recreate only the Predictor |
| `docker compose stop` | Stop services without removing containers |
| `docker compose down` | Stop and remove containers and networks |

## Getting Started (Local Development)

The frontend, backend API, MongoDB database, and Python prediction service can also run as separate processes during local development.

### Prerequisites

- Node.js and npm
- Python with support for the pinned dependencies
- A MongoDB database
- A Google Gemini API key for investment guidance and chatbot features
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

Create a `.env` file inside `backend/` by copying `backend/.env.example`:

```env
PORT=9000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173

MONGO_URI=mongodb://127.0.0.1:27017/investly
PREDICTOR_API_URL=http://127.0.0.1:8000

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

### Backend Environment Variables

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `MONGO_URI` | No | `mongodb://127.0.0.1:27017/investly` | Local MongoDB connection string |
| `MONGO_USERNAME` / `MONGO_PASSWORD` / `MONGO_CLUSTER_URL` / `MONGO_DATABASE` | No | — | Set all four to use MongoDB Atlas instead of `MONGO_URI` |
| `GEMINI_API_KEY` | For AI features | — | Investment guidance and chatbot |
| `GEMINI_MODEL` | No | `gemini-3.5-flash-lite` | Gemini model ID |
| `PREDICTOR_API_URL` | No | `http://127.0.0.1:8000` | Python prediction service base URL |
| `CORS_ORIGIN` | No | `http://localhost:5173` | Comma-separated list of allowed browser origins |
| `COOKIE_SECURE` | No | `true` in production | Force the session cookie `Secure` flag on or off |
| `PORT` | No | `9000` | API port |

### 3. Set Up and Run the Python Prediction Service

The Python service handles apartment price predictions using the trained machine-learning model.

From the repository root:

```bash
cd backend/predictor
```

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

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the service:

```bash
uvicorn main:app --reload
```

The service will be available at:

- API root: http://127.0.0.1:8000/
- Health check: http://127.0.0.1:8000/health
- Interactive API documentation: http://127.0.0.1:8000/docs

**Required model and data files:**

The prediction service expects the trained model:

```text
backend/predictor/price_predictor_model.pkl
```

It also loads district reference data from:

```text
backend/data/district_df.csv
```

Make sure both files are available before starting the service.

### Machine Learning Dependency Compatibility

The trained model was created using the following Python environment dependencies:

| Package | Training Environment Version |
|---|---|
| scikit-learn | `1.0.2` |
| NumPy | `1.26.2` |
| pandas | `2.1.3` |
| joblib | `1.3.2` |
| SciPy | `1.15.3` |

The Predictor Docker image uses Python `3.10` to accommodate the older scikit-learn version used by the serialized model.

Keep the model's training and inference dependencies compatible. Loading serialized scikit-learn models across different library versions is not guaranteed to work.

### 4. Start the Node.js Backend

Open a new terminal from the repository root:

```bash
cd backend
```

Install dependencies if needed:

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

### 5. Start the Frontend

Open another terminal from the repository root:

```bash
cd frontend
```

Install dependencies if needed:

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

### Running the Full Application Locally

Keep the following services running simultaneously, each in its own terminal:

| Service | Command | Default Address |
|---|---|---|
| Python Prediction Service | `uvicorn main:app --reload` | `http://127.0.0.1:8000` |
| Node.js Backend | `npm run start` | `http://localhost:9000` |
| React Frontend | `npm run dev` | `http://localhost:5173` |
| MongoDB | MongoDB service | `mongodb://127.0.0.1:27017` |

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
- The model and district reference data are loaded during application startup and kept in memory for subsequent prediction requests.
- Prediction quality depends on the training data, model, and evaluation process. No specific accuracy score is claimed here.

## Development Notes

Inveslty is an ongoing project. Areas for further improvement include:

- Stronger authentication and session management.
- More granular authorization and access control.
- Consistent input validation and error handling.
- Automated tests for backend routes and prediction logic.
- CI/CD pipeline for automated builds and deployments.
- Production deployment with HTTPS and secure cookie configuration.
- Improved model evaluation and prediction monitoring.
- Operational monitoring and centralized logging.

These are development priorities; the project should not be considered production-ready without further review.

## License

The original repository includes an MIT-style license notice attributed to FCDS Graduation Project (2025). Review the repository's licensing and contributor ownership arrangements before redistributing or reusing the project.
