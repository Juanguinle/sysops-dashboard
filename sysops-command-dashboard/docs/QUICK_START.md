# Quick Start Guide

## Prerequisites

Install required software:

- Node.js 18+ ([download](https://nodejs.org/))
- npm 9+ (comes with Node.js)
- Git ([download](https://git-scm.com/))
- AWS CLI ([install guide](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html))
- Redis (optional for local dev, can use Docker)

## Initial Setup

### 1. Clone Repository

```bash
git clone <repository-url> sysops-command-dashboard
cd sysops-command-dashboard
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your API credentials:

```bash
# Required for basic functionality
NEWRELIC_API_KEY=<your-key>
NEWRELIC_ACCOUNT_ID=<your-account-id>
AWS_REGION=us-east-1
GITHUB_TOKEN=<your-token>

# Optional for full features
SLACK_BOT_TOKEN=<your-token>
REDIS_HOST=localhost
```

### 4. Verify Setup

```bash
# Validate schemas
npm run validate:schemas

# Run tests (when implemented)
npm test
```

### 5. Start Development Server

```bash
npm run dev
```

Dashboard accessible at `http://localhost:3000`

## Directory Setup Commands

If starting from scratch, create the directory structure:

```bash
mkdir -p src/{frontend,backend}/{components,routes,services}
mkdir -p docs/{decisions,api,deployment,runbooks}
mkdir -p schemas
mkdir -p scripts
```

## Getting API Credentials

### NewRelic API Key
1. Log in to NewRelic
2. Navigate to Account settings > API keys
3. Generate a User API key
4. Copy key to `NEWRELIC_API_KEY` in `.env`

### GitHub Personal Access Token
1. Go to GitHub Settings > Developer settings > Personal access tokens
2. Generate new token (classic)
3. Select scopes: `repo`, `workflow`, `read:org`
4. Copy token to `GITHUB_TOKEN` in `.env`

### AWS Configuration
```bash
aws configure
# Enter your AWS Access Key ID
# Enter your AWS Secret Access Key
# Set default region (e.g., us-east-1)
```

### Slack Bot Token
1. Create a Slack App at api.slack.com/apps
2. Enable Bot Token with scopes: `channels:history`, `chat:write`
3. Install app to workspace
4. Copy Bot User OAuth Token to `SLACK_BOT_TOKEN`

## Running with Docker (Optional)

If you prefer containerized development:

```bash
# Build image
npm run docker:build

# Run container
npm run docker:run
```

## Next Steps

1. Review `/docs/decisions/001-tech-stack.md` for architecture rationale
2. Read `ARCHITECTURE.md` for system design overview
3. Implement first integration following `/docs/PROJECT_STRUCTURE.md`
4. Start with L0 static mockup before real API integration

## Common Issues

### Redis Connection Error
If Redis is not installed locally:

```bash
# Using Docker
docker run -d -p 6379:6379 redis:7-alpine

# Or install locally (macOS)
brew install redis
brew services start redis
```

### AWS CLI Not Found
Install AWS CLI v2:

```bash
# macOS
brew install awscli

# Linux
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install
```

### Module Not Found Errors
Ensure all dependencies are installed:

```bash
rm -rf node_modules package-lock.json
npm install
```

## Development Workflow

1. Create feature branch: `git checkout -b feature/l1-k8s-metrics`
2. Document decisions in `/docs/decisions/` if needed
3. Define schemas in `/schemas/` before integration
4. Implement backend service + route
5. Build frontend component
6. Write tests
7. Create PR with documentation updates

## Support

For questions or issues:
- Check `/docs/runbooks/` for operational guides
- Review `ARCHITECTURE.md` for design decisions
- Consult `/docs/decisions/` for rationale
