# Project Structure

## Directory Layout

```
sysops-command-dashboard/
│
├── src/                        # Application source code
│   ├── frontend/               # Frontend React application
│   │   ├── components/         # Reusable UI components
│   │   ├── pages/              # Page-level components (L0, L1, L2, L3)
│   │   ├── services/           # API client services
│   │   ├── utils/              # Helper functions
│   │   └── App.js              # Main application entry
│   │
│   └── backend/                # Backend Node.js API server
│       ├── routes/             # Express route handlers
│       ├── controllers/        # Business logic controllers
│       ├── services/           # External API integration services
│       ├── middleware/         # Express middleware (auth, logging)
│       ├── models/             # Data models (if needed)
│       ├── config/             # Configuration loaders
│       └── server.js           # Server entry point
│
├── docs/                       # Documentation
│   ├── decisions/              # Architectural Decision Records (ADR)
│   │   └── 001-tech-stack.md
│   ├── api/                    # API documentation
│   ├── deployment/             # Deployment guides
│   └── runbooks/               # Operational runbooks
│
├── schemas/                    # JSON schemas for API responses
│   ├── newrelic-applications.json
│   ├── aws-eks-cluster.json
│   ├── github-deployments.json
│   └── slack-message.json
│
├── scripts/                    # Automation scripts
│   ├── validate-schemas.js     # Schema validation
│   ├── deploy.sh               # Deployment script
│   └── seed-data.js            # Mock data generator for development
│
├── .gitignore                  # Git ignore rules
├── .env.example                # Environment variable template
├── package.json                # Node.js dependencies and scripts
├── README.md                   # Project overview
└── ARCHITECTURE.md             # System architecture documentation
```

## Key Files

### Configuration
- `.env.example`: Template for environment variables
- `package.json`: Node.js project configuration and scripts

### Documentation
- `README.md`: Project setup and overview
- `ARCHITECTURE.md`: System design and data flow
- `docs/decisions/*.md`: Architectural decision records

### Schemas
- `schemas/*.json`: JSON Schema definitions for external API responses

### Scripts
- `scripts/validate-schemas.js`: Validates all JSON schema files
- `scripts/deploy.sh`: Deployment automation (to be created)
- `scripts/seed-data.js`: Generates mock data for development (to be created)

## Development Workflow

1. **Before Coding**: Document decision in `/docs/decisions/` if architectural
2. **Define Schemas**: Add JSON schema to `/schemas/` before integration
3. **Implement Backend**: Add API routes and integration services
4. **Build Frontend**: Create UI components consuming backend APIs
5. **Test**: Write tests alongside implementation
6. **Document**: Update relevant docs in `/docs/`

## File Naming Conventions

### Backend
- Routes: `{resource}.routes.js` (e.g., `cluster.routes.js`)
- Controllers: `{resource}.controller.js`
- Services: `{source}.service.js` (e.g., `newrelic.service.js`)

### Frontend
- Components: `PascalCase.jsx` (e.g., `ClusterHealth.jsx`)
- Pages: `PascalCase.jsx` (e.g., `L0Dashboard.jsx`)
- Services: `camelCase.service.js` (e.g., `apiClient.service.js`)

### Schemas
- Format: `{source}-{resource}.json` (e.g., `aws-eks-cluster.json`)

### Documentation
- ADRs: `{number}-{title}.md` (e.g., `001-tech-stack.md`)
- Runbooks: `{task}.md` (e.g., `restart-cluster.md`)

## Next Steps

1. Implement backend server skeleton in `src/backend/server.js`
2. Create L0 static HTML mockup in `src/frontend/`
3. Add integration services in `src/backend/services/`
4. Build React components for L1-L3 views
