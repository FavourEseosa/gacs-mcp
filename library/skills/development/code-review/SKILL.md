---
title: Code Review
description: Systematic checklist and process for reviewing code changes in any language or framework.
domain: development
tags: [code-review, quality, pr]
version: 1.0.0
references: []
scripts: []
assets: []
---

# Code Review

Use this skill when reviewing a pull request, diff, or code passage submitted for feedback.
Work through each section in order. Surface all issues in one pass — no drip-feeding feedback.

## Step 1 — Understand the Intent

Before reading code, establish:
- What is this change trying to do?
- What is the scope? (single function, module, full feature)
- Are there linked tickets, specs, or designs to check against?

Read the PR description or ask if it is missing.

## Step 2 — Correctness Check

Verify the code does what it claims:
- Does it handle the happy path correctly?
- Does it handle edge cases — empty inputs, nulls, large values, concurrent access?
- Are error conditions caught and handled gracefully?
- Are any external assumptions (API shape, env vars) documented?

## Step 3 — Code Quality

- Functions are focused — each does one thing
- No magic numbers or unexplained constants
- Variable and function names reveal intent
- No duplicate logic — DRY without being needlessly abstract
- No commented-out code

## Step 4 — Security

- No secrets, tokens, or credentials in code or comments
- User input is validated and sanitised before use
- No SQL concatenation — parameterised queries only
- Dependencies: any new packages scrutinised for necessity and maintenance status

## Step 5 — Tests

- Is there test coverage for the new behaviour?
- Do existing tests still pass?
- Edge cases from Step 2 should have corresponding test cases

## Step 6 — Deliver Feedback

Format feedback as:
- **Must fix** — correctness or security issues. Block merge.
- **Should fix** — quality or maintainability issues. Request changes.
- **Suggestion** — optional improvements. Non-blocking.

Lead with what works well before listing issues.

## References

No reference files for this skill.
