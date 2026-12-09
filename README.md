# 6265 Software Testing: React Duolingo Clone

Automated unit and end-to-end (E2E) test suite for the **React Duolingo Clone** (`react-duolingo`), a Next.js, TypeScript, Tailwind CSS, and Zustand web application.

## Test Suite Structure

* `src/__tests__/stores/` & `src/stores/*.test.ts` — Jest unit tests covering in-memory Zustand state slices (language selection, XP daily goal boundaries, streak counter logic, and Lingot shop economy using BVA and ISP).
* `cypress/e2e/` — Cypress end-to-end functional specs covering onboarding, multiple-choice and word-bank lesson interactions, lesson completion vs. mid-lesson quit flows, and client-side routing persistence.
* `cypress/support/` — Custom Cypress commands and E2E support configuration.
* `jest.config.ts` & `jest.setup.ts` — Jest, JUnit XML, and Istanbul code coverage configurations.
* `cypress.config.ts` — Cypress runner and viewport configurations.

## Local Setup Instructions

1. **Clone this repository:**
   ```bash
   git clone [https://github.com/RyeBreadCC/6265-Testing-Project.git](https://github.com/RyeBreadCC/6265-Testing-Project.git)
   ```
2. **Navigate into the project directory:**
   ```bash
   cd 6265-Testing-Project
   ```
3. **Install all application and testing dependencies:**
   ```bash
   npm install
   ```
   *(Note for Windows Users: If `npm install` throws an Execution Policy error, open PowerShell as Administrator and run `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`, then restart your terminal.)*

## Running the Tests

### 1. Unit Tests & Code Coverage (Jest)

Run all Jest unit tests in the terminal:
```bash
npx jest
```

Run Jest with Istanbul code coverage reporting (outputs HTML report to `coverage/lcov-report/index.html`):
```bash
npx jest --coverage
```

### 2. End-to-End Tests (Cypress)

Cypress tests execute against the local Next.js development server (`http://localhost:3000`).

1. **Start the application** in Terminal 1:
   ```bash
   npm run dev
   ```
2. **Run the Cypress E2E suite** in Terminal 2:
   * Headless CLI execution:
     ```bash
     npx cypress run
     ```
   * Interactive Cypress Test Runner UI:
     ```bash
     npx cypress open
     ```




## Original README from Bryan Jennings Below:

https://react-duolingo-clone.vercel.app/ 

A simple [Duolingo](https://www.duolingo.com) web app clone written with [React](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Next.js](https://nextjs.org/), [Tailwind](https://tailwindcss.com/), and [Zustand](https://github.com/pmndrs/zustand). I used [create-t3-app](https://github.com/t3-oss/create-t3-app) to initialize the project.

<img src="./screenshots/screenshot-mobile.png" alt="Mobile screenshot" />
<img src="./screenshots/screenshot-desktop.png" alt="Desktop screenshot" />
