# Senior DevSecOps Engineer Interview

## Interview Guidelines

- **Time limit: 1 hour** (total, including any introduction and wrap-up). Focus on quality over completeness — finishing two tasks well is better than rushing through all three. Task 4 should be written as you go.
- **No cloud accounts or deployments are required.** You will not need access to Azure, AWS, OpenAI, or any external service. All work is validated locally.
- :white_check_mark: Google / Internet Search
- :white_check_mark: AI questions w/o copy-paste (eg. Claude, ChatGPT, Perplexity) - except for Task 4, but all answers and code must be in your own voice and reflect your own understanding
- :x: AI coding agents, AI autocomplete (eg. Copilot, Cursor, Claude Code)
- :x: Changes made prior to the interview will not be accepted

## Preparation

- [ ] Fork the repository and clone to your local machine
- [ ] Install Docker
- [ ] Install Node.js (v20+) and npm
- [ ] Install [Pulumi CLI](https://www.pulumi.com/docs/install/)
- [ ] Run `cd infrastructure/pulumi && npm install` to restore Pulumi dependencies
- [ ] Review the existing infrastructure in `infrastructure/` to understand the current architecture
- [ ] Review the existing workflows in `.github/workflows/`
- [ ] No Azure account or credentials are needed for this interview

## Context

This chat application is deployed on Azure with the following architecture:
- **AKS** cluster running containerized backend and frontend services
- **GitHub Container Registry (GHCR)** for Docker image storage
- **PostgreSQL Flexible Server** for persistence
- **Azure OpenAI** for LLM capabilities

A Pulumi (TypeScript) program in `infrastructure/pulumi/` provisions the infrastructure for this application. Your tasks involve containerizing the backend for production, securing the build pipeline, and extending the infrastructure.

This interview is intentionally designed to reward sound engineering judgment over memorization. If you make an assumption, document it. If you see a limitation in the current repo or platform, call it out and choose a pragmatic path forward.

All tasks must be completed and validated locally in your development environment.

## Tasks

### 1. Containerize the Backend for Production

The backend application in `backend/` has a development Dockerfile but no production-ready container image. Create a production Dockerfile and a GitHub Actions workflow to build it.

#### a. Production Dockerfile

Create `backend/Dockerfile.prod` optimized for production deployment:

- Choose an appropriate base image strategy for a Python application with compiled dependencies
- Ensure the image follows container security best practices (non-root execution, minimal attack surface)
- Optimize for image size and build caching with Docker layer ordering

#### b. Build Workflow

Create a GitHub Actions workflow at `.github/workflows/backend-build.yml` that builds and publishes the backend image:

- Trigger on pushes to `main` that modify `backend/**`, and support `workflow_dispatch`
- Build with Docker Buildx and use GitHub Actions cache for layer caching
- Push to GHCR, tagged with the git SHA (not `latest`)
- Authenticate to GHCR using the built-in `GITHUB_TOKEN`

**Validation (local only):**
- `docker build -f backend/Dockerfile.prod backend/` completes successfully
- Optionally run the image locally to sanity-check startup and health behavior
- Workflow YAML is reviewed for correctness; no GitHub/Azure deployment is required

### 2. Add Supply Chain Security Scanning

The existing CI workflows run linting and type checking but have no security gates. Add workflow jobs that cover the following areas:

- **SAST** — static analysis of the application source code
- **SCA** — software composition analysis of dependency manifests
- **Container image scanning** — vulnerability scanning of the built Docker image
- **SBOM generation** — produce a software bill of materials for the built image

For each tool you add:

- Explain why you chose it over alternatives (in your notes document, Task 4)
- Configure severity thresholds that balance security with developer velocity
- Ensure results are surfaced in a way that integrates with GitHub (e.g., SARIF reports, artifacts, PR annotations)

Security scanning must be designed to gate merges to `main` once branch protections are enabled.
Document the exact required status checks and branch protection settings in your notes file.

**Validation (local only):**
- Run `actionlint` against your workflow files to validate workflow syntax and structure
- Optionally run `act --dryrun` for your workflow(s) to validate trigger and job wiring
- Workflow design is reviewed for correctness, completeness, and merge-gating readiness
- If you choose, you may run scanners locally (for example via Docker CLI containers), but this is optional

### 3. Extend Pulumi Infrastructure (TypeScript)

A Pulumi program is provided in `infrastructure/pulumi/` that provisions the resource group for this application. Extend it to provision the Azure OpenAI resources the application needs.

- Add an Azure OpenAI account (`CognitiveServicesAccount` with kind `OpenAI`) and a GPT-4o model deployment
  > **Tip:** Use a placeholder API key in a valid format (e.g., `00000000000000000000000000000000`) for local type-checking. Azure OpenAI keys are 32-character hex strings.
- Use Pulumi **stack configuration** for all environment-specific values (location, model version, TPM capacity) — no hardcoded environment data
- Mark the API key as a **Pulumi secret output**
- Export the endpoint URL, deployment name, and API key as stack outputs

**Validation (local only):** `cd infrastructure/pulumi && npx tsc --noEmit` should complete without type errors.

### 4. Capture Your Engineering Decisions

Add a short `DEVSECOPS_NOTES.md` file at the repository root that covers:

- Assumptions you made and why
- Why you chose specific security scanning tools over alternatives
- Tradeoffs you considered (e.g., base image selection, severity thresholds, build caching strategies)
- Required status checks and branch protection settings needed to enforce merge gating
- Known gaps or follow-up work you would prioritize for production
- You may use AI to create this documentation but the output must be in your own voice and reflect your own understanding

## Evaluation Criteria

- **Security posture** — secrets handling, least privilege, container hardening, supply chain security
- **Production readiness** — image optimization, build caching, failure handling
- **IaC best practices** — idempotency, parameterization, type safety, modularity
- **CI/CD design** — separation of concerns, gating, traceability, GitHub-native integration
- **Containerization** — multi-stage builds, minimal attack surface, layer optimization
- **Engineering judgment** — ability to make reasonable assumptions, explain tradeoffs, and select appropriate tooling
- **Local verifiability** — solution quality can be assessed without deploying to cloud infrastructure
