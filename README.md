# MigrateSafe

MigrateSafe is a MERN application that helps plan a cloud migration. A migration can break things when nobody knows what depends on what. MigrateSafe lets you list a system's resources, map the dependencies between them, see the risks and get an order to move them in.

## Features and Functionality

- Register and log in (passwords hashed with bcrypt, JWT authentication)
- Create, edit and delete migration projects
- Add, edit and delete resources with a type, environment and criticality
- Add, edit and delete dependencies between resources
- AI dependency suggestions from Groq. Each suggestion comes with a reason and nothing is saved until the user adds it
- Rule-based risk score listing shared dependencies, critical production resources, circular dependencies and unmapped resources
- Migration order that moves dependencies first and groups circular dependencies together

## Technologies used

- Frontend: React, Vite, React Router, Axios
- Backend: Node.js, Express, express-validator, express-rate-limit, Helmet
- Database: MongoDB Atlas with Mongoose
- AI: Groq API
- Tests: Node's built-in test runner

## Architecture

The React app calls a REST API with the JWT in the Authorization header. Express routes pass requests to controllers, which use repositories to read and write MongoDB through Mongoose models. Services hold the risk rules, the migration order and the Groq request.

```mermaid
flowchart TD
    A[User] --> B[React frontend]
    B -->|REST API with JWT| C[Express backend]
    C --> D[Auth check and validation]
    D --> E[Controllers]
    E --> F[Repositories]
    F --> G[(MongoDB Atlas)]
    E -->|Suggest dependencies| H[Groq AI]
    H -->|Suggestions| I[User reviews and adds]
    E -->|Risk assessment| J[Risk service]
    J --> K[Score, findings and migration order]
```

## Setup and Installation instructions

**Requirement:** You need Node.js 18 or newer, a MongoDB connection string and a Groq API key.

### 1. Clone the project and open it

```bash
git clone https://github.com/JayasreeUppari/MigrateSafe.git
cd MigrateSafe
cd backend
npm install
```

### 2. Create backend/.env

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_string
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.3-70b-versatile
```

### 3. Install the frontend and create frontend/.env

```bash
cd ../frontend
npm install
```

```env
VITE_USE_MOCK=false
VITE_API_URL=http://localhost:5000/api
```

## Run

1. Start the backend in one terminal:

   ```bash
   cd backend
   npm run dev
   ```

2. Start the frontend in another:

   ```bash
   cd frontend
   npm run dev
   ```

   Open http://localhost:5173.

3. To run the tests:

   ```bash
   cd backend
   node --test
   ```

## Short Demonstration

[Watch the demo video](https://drive.google.com/file/d/12Qc6eYxf311xI148lQR-kwL7a6DfmZlq/view?usp=sharing) (1 min 45 sec)

## AI development experience

I used the Code0 VS Code extension for parts of this project.

1. **Frontend development**
   Code0 generated the React frontend: pages, components, authentication context and a mock API service (see [frontend/CODE0_LOG.md](frontend/CODE0_LOG.md)). I verified it by running the app against the real backend and testing it by hand. Outcome: a working interface.

2. **AI suggestion API**
   Code0 added the rate-limited route, the controller and a test script. When I ran it the backend crashed. With another AI's help I found wrong import paths, missing await calls, a UUID check that rejected MongoDB ids and a call to a function that did not exist. Outcome: with the corrected routes and controller, suggestions work. I tested them on two sample projects.

3. **Migration order tests**
   Code0's test writer created tests for a chain, two loops, no dependencies and a missing id. I ran them myself with `node --test`. Outcome: all passed with no application code changes.

4. **Risk service tests**
   Code0 wrote tests with stubbed repositories. The first version did not await an async function, and the rewrite did not pass dependencies to the stubs. I fixed the tests with other AI's assistance. Outcome: all 13 tests in the project pass.

## Known limitations

- AI suggestions are guesses based on resource details, so the user must review them. In testing it suggested some links I had not expected.
- If the Groq request fails, the app currently reports that there are no suggestions instead of showing the error.
- The risk score uses fixed weights and is only a guide.
- Dependencies are entered or confirmed by the user. They are not discovered from real network traffic.
- Some controllers return the internal error message when a request fails, for example with a badly formed id.
- Automated tests cover the risk rules and migration order only. Other workflows were tested by hand.
