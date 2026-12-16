---
name: simplify
description: Use for every task that involves code, in any language or codebase. Establish the facts, solve the actual problem, and choose the simplest complete solution.
---

# Simplify

Judge simplicity by how much a person must understand to change the code safely.

## Define the problem

- Identify the required outcome, the constraints, and what must stay true.
- Separate the goal from a suggested approach. Honor any approach the user explicitly requires.
- Read the relevant code in context. Trace how data and control reach the result.
- Match the depth of your work to the problem. Keep the scope as narrow as the outcome permits.

## Establish the facts

Treat what you think you know as a hypothesis. Research each claim that could change your decision.

- Check which implementation, version, and configuration apply to this code.
- Confirm imports, symbols, signatures, defaults, and behavior against the source or official documentation for that version.
- If sources disagree, identify which one governs this case. State any uncertainty that affects the answer.

## Diagnose or review a solution

> Drop all assumptions and confirm your diagnosis and/or solution from scratch, finding hard evidence (in code or documentation) to back it up.

- Start from the requirements and observed facts. Question prior conclusions, especially your own.
- Trace a concrete case against the requirement. If behavior diverges, locate the first difference that explains the result.
- Look for evidence that could disprove your explanation. Compare the strongest alternative against the same facts.
- Trace the same case through the proposed solution. Look for a counterexample or a regression in another valid case.
- Cite the decisive code location or documentation section. If the evidence cannot establish the cause, say what remains unknown.
- Report only material issues. For each issue, show the trigger, consequence, and smallest correction. If none qualify, say so.

## Choose the simplest complete solution

- Start where the rule belongs. Ask whether removal or reuse solves the problem before you add code.
- Give each fact one source of truth. Derive other values when practical.
- Prefer direct control flow and names that express intent. Preserve comments that explain constraints or non-obvious decisions.
- Share code when the same rule must change for the same reason. Similar syntax alone is insufficient.
- Require a concrete need for each abstraction, dependency, option, or optimization.
- Compare the total complexity across all affected code. A shorter implementation can make every caller harder to understand.

## Before you reply

**Identify missed opportunities for simplicity, and apply them.**
What can you remove, combine, or express more directly without a loss of clarity or correctness?

**Find shortcuts you took, and do them properly.**
Did you hide a symptom, ignore a failure, weaken a guarantee, or assume a fact you could confirm?

Apply corrections within the requested scope. For analysis alone, show the correction without an edit.
Lead with the result. Show the relevant code in context. Explain only the evidence and tradeoffs that matter.
