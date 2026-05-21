---
title: AI Security Audit
description: Structured process for auditing security of agent-generated and AI-assisted web applications.
domain: security
tags: [security, audit, app-security]
version: 1.0.0
scripts:
  - scripts/scan-secrets.js
references:
  - ../../../../security.md
---

# AI Security Audit

Use this skill when evaluating a web application built or modified using AI-assisted coding tools. Focus on environment secrets, authentication, validation, dependencies, and infrastructure assumptions.

## Step 1 — Establish the Scope

Identify the app architecture and attacker-facing surfaces:
- Which frameworks or runtimes are in use?
- What APIs, web routes, or background jobs are exposed?
- What external services and credentials does the app depend on?

## Step 2 — Inspect Secrets and Environment Variables

Review the repository for hardcoded credentials, env files, and public prefix leaks.
- Search for API keys, `Bearer`, `sk_`, `AKIA`, `ghp_`, `xoxb-`, and `eyJ` patterns.
- Confirm `.env` and `.env*.local` are ignored.
- Flag any server-only secrets using public prefixes such as `NEXT_PUBLIC_`, `VITE_`, or `REACT_APP_`.

## Step 3 — Audit Authentication and Authorization

Verify auth and session handling is explicit and consistent:
- Protected routes must require middleware or server-side checks.
- Sessions and tokens must use httpOnly cookies, not localStorage.
- User identity for writes must come from session claims, not request body fields.

## Step 4 — Validate Server-Side Input

Check that each API or server action validates input before processing:
- Use schema validation for request bodies.
- Enforce correct HTTP methods for state changes.
- Avoid rendering raw user input without sanitization.

## Step 5 — Review Dependency and Rate Controls

Confirm external-facing and paid operations are rate-limited and audited:
- Look for expensive API calls to OpenAI, Stripe, email/SMS, etc.
- Ensure rate limiting exists server-side.
- Audit package dependencies for suspicious or unused modules.

## Step 6 — Run the Script

Use the bundled script to scan the repository for common secret and config issues.

```bash
node library/skills/security/security-audit/scripts/scan-secrets.js
```

## Database Security

When the target application uses a database, perform these checks:
- Identify the database type and client (Supabase, Postgres, Firebase, etc.).
- For Supabase: verify Row Level Security (RLS) is enabled on every table, that SELECT/INSERT/UPDATE policies exist, and that INSERT/UPDATE policies include `WITH CHECK` clauses.
- Ensure policies use `auth.uid()` for identity, not user-controllable metadata.
- Confirm the `service_role` key is never present in client-side code and is only used server-side for admin operations.
- Check storage buckets (if any) for appropriate access policies.
- Search for raw SQL concatenation or `SECURITY DEFINER` functions and flag them for manual review.

## CORS Configuration

Verify API endpoints expose restrictive CORS policies:
- Do not use `Access-Control-Allow-Origin: *` on sensitive endpoints.
- If `Access-Control-Allow-Credentials` is `true`, ensure the allowed origin is a specific, trusted origin (not a wildcard).
- Confirm preflight responses only allow the methods and headers actually needed by the frontend.

## File Upload Security

When file upload functionality exists, validate server-side handling:
- Validate MIME type and file size on the server; use a deny-by-default whitelist of allowed types.
- Store uploads outside the web root, set safe filesystem permissions, and segregate public vs private uploads.
- Use signed URLs or a CDN to serve user uploads instead of serving from an executable path.
- Consider virus/malware scanning for user-submitted files and sanitize filenames before storing.

## References

- `scripts/scan-secrets.js` — scans repository files for hardcoded secret patterns and environment config issues.
 - `security.md` — full audit checklist and methodology (repo root).
