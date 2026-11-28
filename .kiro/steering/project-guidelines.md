# Project Guidelines

These rules apply to all implementation work in this repository.

## Project Context

We are building **Quantum Studio**, an interactive enterprise demonstration platform with two independent workflows:
- Quantum App Modernization.
- Quantum Solution Development.

## Technology Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui where appropriate
- Lucide React icons
- React Router
- Vitest and React Testing Library for testing

## Architecture Rules

- Frontend-only application. No backend, database, authentication, or server-side services.
- Implement a dedicated service layer that simulates backend API calls.
- All mock services must return asynchronous Promises.
- Keep mock data separate from components.
- Use TypeScript interfaces and types.
- Feature-based structure: workflow-specific code lives in `src/features/modernization/` and `src/features/newapp/` (no imports between them). Shared UI lives in `src/components/`. Domain logic, types, services, mocks and infrastructure live in their shared directories.
- Separate presentation, business logic, data access, and routing.
- Make service implementations replaceable with real API integrations in the future (program against interfaces, not concrete mocks).
- Avoid unnecessary dependencies.

## UI and UX Rules

- Mobile-first responsive design.
- Enterprise-grade SaaS visual design.
- Consistent design system: typography, spacing, colors, and components.
- Use reusable components.
- Ensure accessibility and keyboard navigation.
- Provide loading, empty, success, and error states where appropriate.
- Provide skeletons where the UI is waiting for data.
- All interactive controls must work.
- Language: Spanish is the canonical UI language (product and AWS service names keep their original language)

## Development Rules

- Use functional React components and hooks.
- Avoid `any` unless strictly justified (add a comment explaining why).
- Keep components focused and reasonably small.
- Do not duplicate business logic.
- Do not hardcode data inside UI components.
- Add tests for important services and user workflows.
- Validate TypeScript (type check) and production builds.
- Do not introduce backend infrastructure or external API dependencies.

## Implementation Discipline

- Follow the approved Kiro specifications.
- Do not silently change approved requirements or architecture.
- If a requirement is ambiguous, ask for clarification or document the assumption.
- Implement in small, verifiable increments.
- Run relevant tests after each implementation phase.
- Do not mark tasks complete until their acceptance criteria are verified.

## Known environment
- Development on Windows with PowerShell. Use PowerShell syntax in commands (`;` or separate calls, not `&&` assumptions in older versions).
- Git repository on branch `master`, no commits yet.
- Target cloud platform: AWS Amplify

## Conventions
- Never commit secrets or AWS credentials. Use environment variables or AWS profiles/Secrets Manager.
- Apply least-privilege IAM permissions.
- Ask before running anything that deploys or changes AWS resources.
