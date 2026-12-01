# SkillGraph — Career & Skill Intelligence Platform

SkillGraph is a full-stack demonstration project for exploring graph-based career and skill relationships. It models professionals, skills, target job roles, companies, and industries to support career matching, skill-gap exploration, similar-professional discovery, and multi-hop career-path queries.

The backend connects to **CognoDB Cloud** through the Neo4j JavaScript driver and runs **openCypher** queries over the Bolt protocol. The project demonstrates how a graph model can represent and query connected career data.

---

## 1. Project Architecture

The system follows a classic monorepo layout separating frontend client and backend API layers. 

```mermaid
flowchart LR
    UI[React Frontend]
    API[Express Backend]
    DB[CognoDB]

    UI -->|HTTP / JSON| API
    API -->|Neo4j Driver / Bolt| DB
```

---

## 2. Graph Data Model

The database maps 5 node types connected via 7 typed directional relationships:

```mermaid
graph TD
    Person -->|HAS_SKILL| Skill
    Person -->|INTERESTED_IN| Role
    Skill -->|RELATED_TO| Skill
    Role -->|REQUIRES| Skill
    Role -->|SIMILAR_TO| Role
    Company -->|HIRES_FOR| Role
    Company -->|OPERATES_IN| Industry
```

### Node Labels and Properties
- **Person**: `id`, `name`, `headline`, `experienceLevel`, `location`, `bio`
- **Skill**: `id`, `name`, `category` (Programming, Database, Framework, Frontend, Backend, Cloud, DevOps, AI), `description`
- **Role**: `id`, `title`, `description`, `level`
- **Company**: `id`, `name`, `description`, `size` (Small, Medium, Large, Enterprise), `website`
- **Industry**: `id`, `name`

### Typed Relationships
- `(Person)-[:HAS_SKILL {proficiency: number}]->(Skill)`
- `(Person)-[:INTERESTED_IN]->(Role)`
- `(Role)-[:REQUIRES {importance: 'Core'|'Important'|'Optional', minimumLevel: number}]->(Skill)`
- `(Role)-[:SIMILAR_TO {similarityScore: number}]->(Role)`
- `(Company)-[:HIRES_FOR]->(Role)`
- `(Company)-[:OPERATES_IN]->(Industry)`
- `(Skill)-[:RELATED_TO {strength: number}]->(Skill)`

---

## 3. Why a Graph Database?

A core challenge in Career Intelligence is finding path-dependencies. For example, answering: *"I know Java, what backend roles can I transition to by learning one related skill?"*

- **Relational Databases (SQL)**: A multi-hop career query can require joining several tables that represent people, skills, skill relationships, role requirements, and roles. Relational databases handle many workloads extremely well; the number and cost of joins depend on the schema, indexes, query plan, and data volume.
- **Graph Databases (openCypher)**: A graph model represents entities as nodes and their connections as relationships. Queries can express multi-hop traversals directly, which can be a natural fit when relationship paths are central to the use case. Actual query performance still depends on the graph engine, indexes, data model, query plan, and size of the graph.

> Note: Graph databases are not a general replacement for SQL databases. Relational databases remain superior for high-volume tabular write transactions, accounting ledgers, and queries that require bulk aggregations across entire entities. SkillGraph uses a graph database specifically because relationships and multi-hop paths are the primary focus.

---

## 4. Main Graph Queries (openCypher)

### Feature 1: Career Match (Weighted Alignment)
Compares a person's skill set and proficiencies with the target role's required skill set, assigning score weight based on skill importance:
```cypher
MATCH (p:Person {id: $personId})
MATCH (r:Role {id: $roleId})
OPTIONAL MATCH (r)-[req:REQUIRES]->(reqS:Skill)
WITH p, r, collect(case when reqS is not null then {id: reqS.id, name: reqS.name, category: reqS.category, importance: req.importance, minimumLevel: req.minimumLevel} else null end) as reqSkills
OPTIONAL MATCH (p)-[has:HAS_SKILL]->(hasS:Skill)
WITH p, r, reqSkills, collect(case when hasS is not null then {id: hasS.id, name: hasS.name, category: hasS.category, proficiency: has.proficiency} else null end) as personSkills
RETURN p, r, 
       [x in reqSkills WHERE x is not null] as requiredSkills, 
       [x in personSkills WHERE x is not null] as personSkills
```

### Feature 2: Similar People (1-Hop Overlap)
Identifies people who have the highest overlap of skills with the subject person:
```cypher
MATCH (p:Person {id: $personId})-[:HAS_SKILL]->(s:Skill)<-[:HAS_SKILL]-(other:Person)
RETURN other, collect(s.name) as sharedSkills, count(s) as sharedCount
ORDER BY sharedCount DESC
LIMIT 5
```

### Feature 3: Multi-Hop Career Path Discovery (3-Hop Traversal)
Finds target roles the subject is close to, by looking at skills they *don't* have that are related to skills they *do* have, which are required for target roles:
```cypher
MATCH (p:Person {id: $personId})-[:HAS_SKILL]->(s1:Skill)-[rel:RELATED_TO]-(s2:Skill)<-[req:REQUIRES]-(r:Role)
WHERE NOT (p)-[:HAS_SKILL]->(s2)
RETURN s1.name as sourceSkill,
       s2.id as targetSkillId,
       s2.name as targetSkill,
       s2.category as targetSkillCategory,
       r.id as targetRoleId,
       r.title as targetRole,
       rel.strength as relationStrength,
       req.importance as importance,
       req.minimumLevel as minimumLevel
ORDER BY rel.strength DESC, r.title ASC
LIMIT 8
```

### Feature 4: Company Skill Explorer
Traverses `Company -> Hires -> Role -> Requires -> Skill` to aggregate skill demands of a specific company:
```cypher
MATCH (c:Company {id: $companyId})-[:HIRES_FOR]->(r:Role)-[req:REQUIRES]->(s:Skill)
RETURN s, count(r) as roleCount, collect(r.title) as roles
ORDER BY roleCount DESC, s.name ASC
```

---

## 5. Technology Stack

### Frontend
- **Framework**: React (v18) with TypeScript
- **Bundler**: Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM (v6)
- **Icons**: Lucide React
- **Network Graph Rendering**: React Flow (`@xyflow/react`)

### Backend
- **Platform**: Node.js, Express, TypeScript
- **Database Client**: `neo4j-driver` (v5)
- **Development Tooling**: `tsx` (TypeScript runner), `nodemon`, `concurrently`

---

## 6. Local Setup and Installation

### Prerequisites
- Node.js (v18+)
- npm

### 1. Clone & Install Dependencies
Run the install script from the project root. This installs root dependencies and uses workspaces to install client and server packages:
```bash
npm run install:all
```

### 2. Configure Environment Variables
Create a `.env` file inside the `server/` directory:
```bash
cp server/.env.example server/.env
```

Open `server/.env` and insert your **CognoDB Cloud** credentials:
```env
COGNODB_URI=bolt+s://<your-cognodb-uri>:7687
COGNODB_USERNAME=<your-username>
COGNODB_PASSWORD=<your-password>
PORT=5000
```

---

## 7. Seeding the Database

Populate the database with realistic, interconnected data (~20 People, 30 Skills, 13 Roles, 9 Companies, 5 Industries) using parameterized Cypher transactions:
```bash
npm run seed
```

This clears the target database (`MATCH (n) DETACH DELETE n`), registers unique constraints, and creates nodes and links. Progress logs will be outputted to the console.

---

## 8. Running the Application

To start both the API server (port 5000) and the React frontend development server (port 3000) concurrently, run:
```bash
npm run dev
```

The client proxy will automatically handle requests from the browser on port 3000 to the API on port 5000.

- **Frontend**: http://localhost:3000
- **API Server**: http://localhost:5000
- **API Health Check**: http://localhost:5000/health

---

## 9. REST API Reference

### People
- `GET /api/people` — List all professionals (with skill counts)
- `GET /api/people/:id` — Details of a person
- `GET /api/people/:id/skills` — Skills of a person with proficiency ratings (1-5)
- `GET /api/people/:id/similar` — Similar professionals (Feature 2)

### Roles
- `GET /api/roles` — List job roles
- `GET /api/roles/:id` — Details of a job role
- `GET /api/roles/:id/skills` — Core / Important skills required for a role

### Companies
- `GET /api/companies` — List hiring companies
- `GET /api/companies/:id` — Details of a company & its active job openings
- `GET /api/companies/:id/required-skills` — Aggregated skill demands (Feature 4)

### Graph Analysis
- `GET /api/graph/stats` — Live node count statistics
- `GET /api/graph/career-match?personId=...&roleId=...` — Skill-gap and percentage match (Feature 1)
- `GET /api/graph/career-paths/:personId` — Multi-hop recommendations (Feature 3)
- `GET /api/graph/companies-by-skills/:personId` — Traverses match companies hiring for roles matching skills

---

## 10. Verification Checklist

During validation, the following user flow is supported:
1. Open **Dashboard** — Verify node count stats are loaded from CognoDB.
2. Go to **People** — View list, search, and choose a person.
3. Observe **Profile** — Verify skills, similar people, and career paths show up.
4. Click **Analyze Role Match** — Test against different roles to see percentage changes.
5. Open **Graph Explorer** — Choose a professional, switch modes, and drag nodes in the interactive network graph.
6. Open **Companies** — Click through companies to see open roles and aggregated skill profiles.

---

## 11. Deployment

### Backend
Deploy the Node server (inside `/server` directory) to services like Heroku, Render, AWS Elastic Beanstalk or a container system. Be sure to configure environment variables (`COGNODB_URI`, `COGNODB_USERNAME`, `COGNODB_PASSWORD`) in the host platform.

### Frontend
Run `npm run build` inside `/client` to generate the static files under `client/dist`. These can be hosted on Vercel, Netlify, Cloudflare Pages, or AWS S3. Configure redirects if using client-side routing.

---

## 12. Screenshots & Demo

Screenshots and a walkthrough video can be added here after capturing the actual running application. No placeholder image or demo link is included.
