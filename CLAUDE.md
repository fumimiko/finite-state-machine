# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Type-safe Finite-State Machine (FSM) implementation in TypeScript. The goal is compile-time validation of state transitions via the Builder pattern—invalid transitions should fail at `tsc`, not runtime.

## Commands

```bash
bun install          # Install dependencies
bun run src/index.ts # Run the project
bun tsc --noEmit     # Type-check (must pass before committing)
bun test             # Run tests (when test files exist)
```

## Tech Stack

- **Runtime:** Bun
- **Language:** TypeScript (strict mode)
- **Key Dependency:** `type-fest` for advanced utility types (`Simplify`, `Promisable`)

## Architecture

- `src/index.ts` — Entry point and FSM implementation
- `FSMBuilder` — Fluent API for defining states, events, and transitions via method chaining (`.addState().addTransition()`)

## Development Guidelines

**Trust the Compiler:**
- Never bypass type errors with `any` or `@ts-ignore`
- Use `unknown` with type narrowing for truly dynamic types
- All code must pass `tsc --noEmit`

**Type Patterns:**
- Use variadic tuples for state/event payloads: `[StateName, ...States[StateName]]`
- Write function overloads for methods with multiple input shapes
- Use structured cloning when chaining builders to prevent reference leaks

**Code Style:**
- Classes/Types/Interfaces: `PascalCase`
- Generics: Descriptive `PascalCase` (`SourceStateName`, `EventDataMap`)
- Variables/Methods: `camelCase`
- Constants: `UPPER_SNAKE_CASE`
- Early returns over deep nesting
- Custom error classes with `cause` property for context

**Git Commits:**
- Format: `type(scope): description` (e.g., `feat(builder): add transition validation`)
- Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`, `ci`, `build`, `revert`
- Do NOT auto-commit

## Context Pointers

Before modifying core types or FSM Builder features, read:
- `agent_docs/code_style.md` — TypeScript generics rules, Builder patterns, and code style details
