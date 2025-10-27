# Automation Scripts

Utilities for deployment, testing, and operational tasks.

## Available Scripts

### Development

**`setup-dev.sh`**  
Initial development environment setup. Installs dependencies, validates credentials, initializes databases.

```bash
./scripts/setup-dev.sh
```

**`test-integrations.sh`**  
Tests connectivity to all external APIs using credentials from `.env`. Validates API keys and permissions.

```bash
./scripts/test-integrations.sh
```

### Deployment

**`build-docker.sh`**  
Builds Docker image with multi-stage optimization. Tags with git commit SHA.

```bash
./scripts/build-docker.sh
```

**`deploy-staging.sh`**  
Deploys to staging environment. Runs smoke tests post-deployment.

```bash
./scripts/deploy-staging.sh
```

**`deploy-production.sh`**  
Deploys to production with approval gate. Requires manual confirmation.

```bash
./scripts/deploy-production.sh
```

### Data Management

**`fetch-schemas.sh`**  
Fetches live API responses and generates/updates schemas in `/schemas`. Useful after vendor API updates.

```bash
./scripts/fetch-schemas.sh
```

**`seed-mock-data.sh`**  
Generates mock data for development testing without hitting live APIs.

```bash
./scripts/seed-mock-data.sh
```

### Maintenance

**`rotate-credentials.sh`**  
Rotates API keys and tokens. Updates Parameter Store values.

```bash
./scripts/rotate-credentials.sh
```

**`health-check.sh`**  
Verifies all integrations are operational. Used in CI/CD pipelines.

```bash
./scripts/health-check.sh
```

## Script Conventions

- All scripts are bash with `#!/bin/bash` shebang
- Exit codes: 0 (success), non-zero (failure)
- Logging: Use `echo` for info, `>&2` for errors
- Credentials: Read from environment variables, never hardcoded
- Idempotent: Safe to run multiple times

## Adding New Scripts

1. Create file in `/scripts` with `.sh` extension
2. Add execute permissions: `chmod +x scripts/yourscript.sh`
3. Document purpose and usage in this README
4. Include error handling and validation
5. Test in development before committing
