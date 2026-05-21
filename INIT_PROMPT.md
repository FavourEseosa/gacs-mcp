# GACS Build — Initial Agent Prompt

Paste this as your first message to the agent:

---

Go through `AGENTS.md` fully before doing anything else. Then read all files in `.agents/` in this order: `memory/` first, then `rules/`, then `skills/`, then `workflows/`.

Once you have full context, begin building GACS using the workflow in `.agents/workflows/build-sequence.md`.

Do not write any code until you confirm your understanding of the architecture by summarising:
1. What GACS is and the problem it solves
2. The two-layer model (meta vs runtime)
3. The folder structure and the role of each directory
4. How the three MCP primitives map to `library/`
5. The skill directory convention (`SKILL.md` + optional subdirs)

Provide me an execution plan and wait for my confirmation before proceeding with any implementation.