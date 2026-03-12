# FSM TypeScript Code Style & Architecture

When modifying the FSM logic or adding new features, strictly adhere to the following paradigms:

### 1. The Core Philosophy
- **Type-Safe by Default:** Maximize compiler capabilities. Catch invalid state transitions at compile-time using advanced generics (`Simplify`, `Promisable`) and conditional types.
- **Functional OOP:** Blend Object-Oriented structures (like `FSM` and `FSMBuilder` classes) with functional principles (pure functions, returning cloned instances instead of mutating state when composing).
- **Explicit over Implicit:** Use explicit generic naming. Use `unknown` and type narrowing if a type is truly dynamic; avoid `any`.

### 2. TypeScript & Typings
- **Variadic Tuples:** Use tuple types with spread operators heavily for state and event payloads (e.g., `[StateName, ...States[StateName]]`).
- **Function Overloading:** Always write proper function signature overloads for methods with multiple input shapes (e.g., `addTransition`, `addState`) before implementing the logic.
- **Immutability:** When chaining builders or cloning the FSM, use structured cloning patterns (e.g., `cloneTransitionTable`) to prevent reference leaking.

### 3. Naming Conventions
- **Classes, Types, & Interfaces:** `PascalCase` (e.g., `StateDataMap`, `FSMBuilder`).
- **Generics:** Use highly descriptive `PascalCase` names (`SourceStateName`, `EventDataMap`). Short names (`S`, `E`) are only acceptable if standard within the class definition.
- **Variables & Methods:** `camelCase` (e.g., `cloneTransitionTable`, `fullDispatch`).
- **Constants:** `UPPER_SNAKE_CASE` for immutable global constants.

### 4. Syntax & Flow
- **Early Returns:** Avoid deep nesting. Use early returns in loops and functions (`if (!transition) continue;`).
- **Error Handling:** Use custom error classes (e.g., `InvalidTransitionEventCause`) and pass exact context to the `cause` property.

### Git Commit
[- Commit format: `feat:`, `fix:`, `chore:`](type: A noun describing the nature of the change. Common types include:
feat: A new feature is introduced. (Correlates with a MINOR release in Semantic Versioning).
fix: A bug fix. (Correlates with a PATCH release in Semantic Versioning).
docs: Documentation-only changes.
style: Formatting, white-space, or general non-code-affecting changes.
refactor: Code changes that neither fix a bug nor add a feature.
perf: Code changes that improve performance.
test: Adding or correcting tests.
chore: Changes to the build process or auxiliary tools and libraries.
ci: Changes to CI/CD configuration files and scripts.
build: Changes that affect the build system or external dependencies.
revert: Reverting a previous commit.
([optional scope]): A parenthesized noun that provides context for the commit, such as a specific module or area of the codebase (e.g., fix(parser): ...).
<description>: A short, imperative-mood summary of the change (e.g., "change" not "changed").)
- And do **NOT**  auto-commit
