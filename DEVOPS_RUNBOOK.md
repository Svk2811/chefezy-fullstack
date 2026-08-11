# ChefEzy DevOps Runbook

## 1. Architecture
```
User (browser) → Frontend (React SPA, served by Nginx/CDN)
                        │  HTTPS/JSON
                        ▼
                 Backend (Express API, container)
                        │
                        ▼
                 MongoDB (Atlas or self-hosted)
```
- Frontend calls the backend only via `VITE_API_BASE_URL`.
- Backend is stateless (JWT-based auth) — safe to run multiple replicas behind a load balancer.

## 2. Environments
| Env | Purpose | Notes |
|---|---|---|
| development | Local machine | `npm run dev` for both apps, local or Atlas free-tier DB |
| staging | Pre-release verification | Mirrors production config, separate DB |
| production | Live traffic | Secrets in a managed secret store, not `.env` files on disk |

## 3. Deployment
1. Merge to `main` triggers CI (`.github/workflows/ci.yml`): install, lint, test, build for both apps.
2. On a green build, deploy:
   - **Backend:** build the Docker image (`server/Dockerfile`), push to your registry, deploy to your host (Render/Railway/ECS/etc.), set env vars from the platform's secret manager.
   - **Frontend:** `npm run build` in `client/`, deploy the `dist/` folder to a static host/CDN, or build `client/Dockerfile` and deploy the Nginx image.
3. Verify `GET /health` on the deployed backend returns `200 {"status":"ok"}` before routing production traffic to the new version.

## 4. Rollback
- Redeploy the previous known-good image tag / previous static build artifact.
- If a bad migration or config change caused the issue, revert the corresponding commit and redeploy.
- Keep at least the last 3 successful build artifacts/image tags available for fast rollback.

## 5. Health checks & monitoring
- `GET /health` — used by the container platform's health check and any uptime monitor.
- Backend logs via `morgan` (HTTP access log) plus `console.error` in the centralized error handler — ship these to your platform's log aggregator.
- Recommended: add an external uptime check (e.g. every 1–5 min) against `/health` with alerting on 2+ consecutive failures.

## 6. Common failures & first steps
| Symptom | First checks |
|---|---|
| 502/503 from load balancer | Is the backend container running? Check `/health` and recent deploy logs. |
| "Not authorized" for all users | `JWT_SECRET` mismatch between deploys, or clock skew. Confirm the secret wasn't rotated without redeploying dependents. |
| Bookings not showing | Check MongoDB connectivity — `db.js` logs connection errors. Check `MONGO_URI` and network/IP allow-list. |
| CORS errors in browser | `CLIENT_URL` on the backend doesn't match the deployed frontend origin. |
| Nearby chefs empty | Confirm `2dsphere` index exists on `Chef.location` and chefs have `availabilityStatus: 'available'`. |

## 7. Secrets & configuration
- All secrets live in the platform's environment/secret manager, never in Git.
- `.env.example` files list required variable **names** only.
- Rotate `JWT_SECRET` and DB credentials immediately if ever exposed (e.g. committed by mistake); this invalidates all existing sessions.

## 8. Database backup & recovery
- If using MongoDB Atlas: enable Atlas's continuous/point-in-time backups on the cluster; document the retention window your plan provides.
- Recovery procedure (test on a staging cluster, never production):
  1. Restore the desired snapshot to a **new** cluster/namespace.
  2. Point a staging backend at the restored cluster and verify data integrity.
  3. Only after verification, plan a cutover window for production restore.

## 9. Security checklist (run before each release)
- [ ] `npm audit` clean or all findings triaged (severity + remediation noted)
- [ ] No secrets in Git history (`git log -p` spot check / secret-scanning tool)
- [ ] CORS allow-list matches only real frontend origins
- [ ] Rate limiting active on `/api/*`
- [ ] Debug/development flags disabled in production env vars

## 10. Completed vs. remaining (fill in as you progress)
**Completed**
- JWT auth, RBAC, password hashing
- Booking lifecycle + chef geospatial search
- CI pipeline, Dockerfiles, health endpoint, centralized error handling

**Remaining / known risks**
- Payments integration not implemented
- No automated DB backup verification job yet (manual per section 8)
- No real-time (WebSocket) push for booking status — currently poll-based
