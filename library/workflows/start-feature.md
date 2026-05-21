---
title: Start a Feature
description: Initiates a structured feature development session with clear scope and acceptance criteria.
version: 1.0.0
---

# Start a Feature

Use this workflow to kick off any new feature, however large or small.
Complete each step before writing code.

## Step 1 — Define the Feature

Answer in writing before starting:
1. What problem does this feature solve for the user?
2. What is the simplest implementation that solves it?
3. What is explicitly out of scope for this iteration?

## Step 2 — Acceptance Criteria

Write at minimum 3 acceptance criteria in the format:
```
Given [context], when [action], then [expected outcome].
```

## Step 3 — Design

For any non-trivial feature:
- Sketch data flow (inputs → transforms → outputs)
- Identify which existing modules are affected
- Identify any new dependencies needed (justify each)

## Step 4 — Branch

```
git checkout -b feat/{feature-name}
```

## Step 5 — Implement

Work in small, commitable units. Commit after each logical unit of work.

## Step 6 — Verify

- All acceptance criteria from Step 2 pass
- Existing tests still pass
- Inspector green (if touching GACS server code)

## Step 7 — PR

Open a pull request against main with:
- What was built
- Why (link to issue or describe the problem)
- How to test it
