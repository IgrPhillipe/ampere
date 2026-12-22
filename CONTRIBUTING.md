# Contributing Guide

## Repository Structure

```
ampere/
├── app/
│   ├── front/          # web interface (React + Vite)
│   └── back/           # API + calculation engine (Java, Spring Boot, PostgreSQL)
├── docs/               # business, product and technical documentation
└── CONTRIBUTING.md     # this file
```

---

## Workflow (Git)

1. Create or pick an issue before implementing significant changes.
2. Create a branch from `main`:
   ```bash
   git checkout -b feat/nome-curto-da-feature
   # or: fix/descricao-do-bug
   ```
3. Implement following the conventions below.
4. Validate locally.
5. Open a Pull Request with a description of what changed, why it changed and how to test it.

### Commit Messages

[Conventional Commits](https://www.conventionalcommits.org/), in English:

```
feat: add demand calculation for residential buildings
fix: correct power factor rounding in multi-unit calc
docs: add normative rules reference to premissas-desafio
refactor: extract ConsumerUnit into its own class
```

---

## Conventions

| Topic                       | Standard                                                      |
| :-------------------------- | :------------------------------------------------------------ |
| Classes, interfaces and enums | PascalCase (`ExampleService`)                               |
| Methods and functions       | camelCase on front-end and back-end (`findById`)              |
| Variables                   | camelCase (`pageSize`)                                        |
| Constants                   | UPPER_SNAKE_CASE (`MAX_PAGE_SIZE`)                            |
| Java packages               | lowercase, no separator (`br.com.ampere.controller`)          |
| Front-end files             | PascalCase for components and pages, kebab-case for the rest  |
| Back-end files              | name of the public class (`ExampleService.java`)              |
| Database tables and columns | snake_case, converted by Hibernate; do not override           |
| Code language               | English (identifiers, commits)                                |
| UI text                     | Portuguese                                                    |
| Error messages (API)        | Portuguese when exposed to the user                           |

> Java code does not use `snake_case`. The only exception is the database schema:
> Hibernate converts `pageSize` into `page_size` through the default naming strategy.

---

## OOP Requirement

The **Object-Oriented Programming** course requires the calculation engine to show OOP design (inheritance, polymorphism, encapsulation). Domain classes such as `BuildingType` (type of building), `ConsumerUnitGroup` (group of consumer units) and `DemandEngine` (demand calculation engine) are modeled explicitly, with no business logic scattered across loose functions. Names follow the table above. The Portuguese normative term appears in parentheses at first mention, to keep traceability with the standard.

---

## Checklist Before the PR

### Front-end

```bash
cd app/front && pnpm validate && pnpm test && pnpm build
```

- [ ] `pnpm validate` passes (formatting, lint and types)
- [ ] `pnpm test` passes
- [ ] `pnpm build` passes
- [ ] `src/routeTree.gen.ts` regenerated and committed, if any route changed
- [ ] No business logic in the route and view layers
- [ ] New shadcn component ported to Base UI and verified in the browser
- [ ] Interface text in Portuguese

### Back-end

```bash
cd app/back && ./mvnw spotless:apply && ./mvnw clean verify
```

- [ ] `./mvnw spotless:check` and `./mvnw clean verify` pass
- [ ] New endpoints documented in the OpenAPI interface
- [ ] OOP design maintained (no calculation logic outside the domain classes)

---

## Reporting Bugs

Open an issue with:

- Observed behavior and expected behavior
- Steps to reproduce
- Environment (local, deploy, branch)
- Screenshots or logs, when relevant

---

Project of the courses **Projetos 3 (SI)** (Projects 3) and **Object-Oriented Programming** (CESAR School, 2026.2).
