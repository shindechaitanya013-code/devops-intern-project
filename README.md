# CI/CD Pipeline with Docker, GitHub Actions, Jenkins and AWS

A Node.js (Express) application containerized with Docker and delivered through two pipelines:
**GitHub Actions** for continuous integration, and **Jenkins on AWS EC2** for build, artifact storage and multi-environment deployments.

## Tech Stack
- Node.js + Express
- Docker, Docker Hub
- GitHub Actions (CI)
- Jenkins (CI/CD)
- AWS: EC2, S3, IAM, Security Groups
- Linux, Bash, Git

## Features
- REST API with a `/health` endpoint
- Automated tests (Node built-in test runner)
- Dockerized application
- Dev and Prod deployments with a manual approval gate

## Pipelines

### GitHub Actions (`.github/workflows/ci-cd.yml`)
On every push or pull request to `main`: install dependencies, run tests, build the Docker image.

### Jenkins (`Jenkinsfile`)
Triggered by a GitHub webhook on every push to `main`:
1. **Install & Test**: tests run inside a Node Docker container
2. **Docker Build**: image tagged with the build number and `latest`
3. **Push to Docker Hub**
4. **Archive Build to S3**: uses the EC2 IAM role, so no access keys are stored
5. **Deploy to Dev**: container on port 3001, then a `/health` smoke test
6. **Manual Approval**: a human approves the production release
7. **Deploy to Prod**: container on port 3002, then a `/health` smoke test

## Architecture
```
GitHub push -> Webhook -> Jenkins (EC2) -> Test -> Build -> Docker Hub + S3
                                                      -> Dev (:3001) -> Approval -> Prod (:3002)
```

## How to Run

### Locally
```bash
npm install
npm start
npm test
```

### With Docker
```bash
docker build -t devops-intern-app .
docker run -p 3000:3000 devops-intern-app
```

## Server Setup
See [docs/SETUP.md](docs/SETUP.md) for the AWS and Jenkins setup steps.

## Screenshots
_Add: Jenkins stage view, EC2 instance, S3 bucket, app running in the browser._

## Challenges and Fixes
_Add 1-2 real problems you hit while building this and how you solved them._
