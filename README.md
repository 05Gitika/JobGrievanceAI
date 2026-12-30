# JobGrievanceAI – AI-Powered Employee Grievance Management System

An AI-assisted employee grievance management platform that enables employees to submit and track workplace complaints while helping HR teams classify, prioritize, and analyze grievances using Machine Learning, NLP, and Generative AI.

## Overview

JobGrievanceAI aims to simplify employee grievance management by providing a centralized platform for complaint submission, tracking, and intelligent analysis.

The application combines a full-stack web architecture with Machine Learning and Google's Gemini API to generate actionable insights from employee complaints.

Employees can securely register, submit grievances, and monitor their complaint status, while HR administrators can access all grievances, analyze complaint patterns, and manage their resolution workflow.

## Key Features

### 1. Authentication & Role-Based Access Control
- Secure employee registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Separate Employee and HR roles.
- HR accounts are provisioned separately to prevent unauthorized privilege assignment.
- Protected routes and role-based API authorization.

### 2. Employee Grievance Management
- Submit workplace complaints through an intuitive interface.
- Track submitted grievances.
- View individual grievance details.
- Monitor grievance analysis and resolution status.
- Access restricted to the employee's own grievances.

### 3. Machine Learning-Based Analysis
The Flask ML service analyzes submitted complaints using:

- **Category Classification:** Predicts the grievance category using Logistic Regression.
- **Priority Detection:** Assigns urgency levels using implemented priority logic.
- **Sentiment Analysis:** Analyzes the emotional tone of complaints using NLTK.
- **Confidence Score:** Provides a model-derived confidence score for classification.

### 4. Gemini-Powered AI Insights
Integration with Google's Gemini API provides additional contextual analysis, including:

- Complaint summaries.
- Identification of key issues.
- Urgency explanations.
- Suggested HR actions.
- Recommended resolution steps.

Gemini-generated insights are advisory and require human HR review.

### 5. HR Dashboard
- View and manage submitted grievances.
- Access grievance analytics and visualizations.
- Filter and search complaints.
- Review ML predictions and AI-generated insights.
- Update grievance workflow statuses.

### 6. Asynchronous Grievance Processing
- Grievances are saved before AI analysis begins.
- Employees receive immediate submission confirmation.
- ML and Gemini analysis runs separately from the initial submission response.
- Analysis states are tracked as `processing`, `completed`, or `failed`.
- Gemini availability is tracked separately to handle external API failures gracefully.

## Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Machine Learning | Python, Flask, scikit-learn |
| NLP | NLTK |
| Generative AI | Google Gemini API |
| Data Processing | Python, Pandas, NumPy |
| API Communication | REST APIs |

## System Architecture

The project follows a modular architecture with separate responsibilities for frontend, backend, database, and AI processing.

```text
                  USER
                    |
                    v
           React + Vite Frontend
                    |
                    v
           Node.js + Express API
                    |
          +---------+---------+
          |                   |
          v                   v
       MongoDB          Flask ML Service
                              |
                   +----------+----------+
                   |          |          |
                   v          v          v
               Logistic    Priority    Sentiment
              Regression    Logic      Analysis
                   |          |          |
                   +----------+----------+
                              |
                              v
                       Gemini API
                              |
                              v
                     AI-Generated Insights
                              |
                              v
                      Node.js Backend
                              |
                              v
                     Update MongoDB
                              |
                              v
                     React Frontend
```

### Component Responsibilities

**Frontend (React + Vite)**
- Provides authentication interfaces.
- Handles grievance submission and tracking.
- Displays dashboards, charts, and analysis results.
- Implements role-based navigation.

**Backend (Node.js + Express)**
- Handles REST API requests.
- Implements authentication and authorization.
- Validates and stores grievance records.
- Communicates with the Flask ML service.
- Updates database records with analysis results.

**ML Service (Python + Flask)**
- Preprocesses grievance text.
- Performs category classification.
- Calculates grievance priority.
- Performs sentiment analysis.
- Integrates with Gemini for contextual insights.

**Database (MongoDB)**
- Stores employee and HR accounts.
- Stores grievance information.
- Maintains classification results and analysis states.
- Tracks grievance workflow status.

## Machine Learning Pipeline

The initial classification model was developed using a synthetic dataset containing 600 records.

| Dataset | Records |
|---|---:|
| Total samples | 600 |
| Training samples | 480 |
| Testing samples | 120 |

**Model:** Logistic Regression

**Dataset Features:**
- `complaint_text`
- `category`
- `priority`

### Processing Workflow

1. Employee submits a grievance.
2. Flask receives the complaint text.
3. Text preprocessing is performed.
4. Logistic Regression predicts the grievance category.
5. Priority logic determines urgency.
6. NLTK-based sentiment analysis evaluates emotional tone.
7. Gemini generates contextual HR insights when available.
8. Analysis results are returned and persisted in MongoDB.

**Model Evaluation Note:** The initial model reported 100% accuracy on the synthetic test dataset. This result does not establish real-world generalization. Evaluation on representative, independently labelled employee complaints is required.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register an employee |
| POST | `/api/auth/login` | Authenticate user and generate JWT |
| GET | `/api/auth/me` | Retrieve authenticated user details |

### Grievance Management

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/grievances/analyze` | Employee | Submit grievance and trigger analysis |
| GET | `/api/grievances` | Employee / HR | Retrieve grievances |
| GET | `/api/grievances/:id` | Employee / HR | Retrieve grievance details |
| PATCH | `/api/grievances/:id/status` | HR | Update grievance status |

**Authorization Rules:**
- Employees can access only their own grievances.
- HR users can access all authorized grievances.
- Only HR users can update grievance workflow status.
- HR accounts cannot be created through public registration.

## Database Design

### User Collection

Stores user authentication and role information.

| Field | Description |
|---|---|
| name | User's name |
| email | User's email |
| password | Hashed password |
| role | Employee or HR |

### Grievance Collection

Stores complaint information and AI-generated analysis.

| Field | Description |
|---|---|
| complaint | Submitted complaint text |
| submittedBy | Authenticated user reference |
| category | Predicted grievance category |
| confidence | Classification confidence score |
| priority | Grievance priority |
| sentiment | Sentiment analysis result |
| geminiAnalysis | Gemini-generated insights |
| geminiStatus | Gemini processing/provider state |
| analysisStatus | Technical analysis state |
| status | HR-managed grievance status |
| createdAt | Creation timestamp |
| updatedAt | Last update timestamp |

## Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js and npm
- Python 3.x
- MongoDB
- Git
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/JobGrievanceAI.git

cd JobGrievanceAI
```

### 2. Configure the Backend

Navigate to your backend directory:

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
```

Start the backend:

```bash
npm start
```

Use the development command configured in your `package.json` if you want to run with automatic restarts.

### 3. Configure the Frontend

Navigate to the frontend directory:

```bash
cd frontend
npm install
npm run dev
```

### 4. Configure the Flask ML Service

Navigate to the ML service directory:

```bash
cd mlservice
```

Create and activate a virtual environment:

```bash
python -m venv venv
```

Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the Flask application using the entry point configured in your project.

**Note:** Update directory names, environment variable names, and startup commands according to your actual repository structure.

## Environment Variables & Security

Never commit sensitive credentials to GitHub.

Add the following to your `.gitignore`:

```gitignore
.env
.env.*
!.env.example

node_modules/
venv/
__pycache__/
*.pyc

.DS_Store
```

Keep MongoDB credentials, JWT secrets, and Gemini API keys exclusively on the backend.

## Challenges & Solutions

| Challenge | Solution |
|---|---|
| Gemini API 503 errors | Implemented retry handling and graceful fallback |
| Gemini returning malformed JSON | Cleaned and parsed structured responses |
| Node-Flask integration issues | Debugged API response structures and field mappings |
| Missing NLTK dependencies | Installed dependencies in the active Python environment |
| Slow grievance submission | Separated grievance persistence from AI analysis |
| Analysis failures | Introduced separate analysis and Gemini status tracking |

## Future Improvements

- Integrate a persistent background job queue with retry and recovery mechanisms.
- Train and evaluate models using real-world, anonymized, human-labelled datasets.
- Improve classification through hyperparameter tuning and model comparison.
- Implement automated testing for authentication and role-based permissions.
- Add audit logs for HR actions.
- Introduce real-time notifications using WebSockets or Server-Sent Events.
- Implement monitoring, logging, rate limiting, and deployment automation.
- Improve data privacy and security through appropriate encryption and retention policies.

## Learning Outcomes

Through this project, I explored and implemented:

- Full-stack application development using the MERN ecosystem.
- REST API development and integration.
- JWT authentication and role-based authorization.
- MongoDB database modelling and management.
- Machine Learning-based text classification.
- NLP and sentiment analysis.
- Integration of Generative AI through the Gemini API.
- Communication between Node.js and Python microservices.
- Asynchronous processing and external API failure handling.
- Debugging and integration of multiple backend services.

## Author

**Gitika Chahar**

B.Tech – Computer Science and Engineering

Netaji Subhas University of Technology (NSUT), New Delhi

---

**JobGrievanceAI** – Making employee grievance management more organized, intelligent, and actionable through AI.
