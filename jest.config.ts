import type { Config } from "jest";
import nextJest from "next/jest.js";

const createJestConfig = nextJest({
  dir: "./",
});

const config: Config = {
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],

  // 1. Output standardized JUnit XML report
  reporters: [
    "default",
    [
      "jest-junit",
      {
        outputDirectory: "./",
        outputName: "junit.xml",
      },
    ],
  ],

  // 2. Enable Istanbul coverage reports scoped to Zustand stores
  collectCoverage: true,
  coverageDirectory: "coverage",
  coverageReporters: ["text", "lcov", "html"],
  collectCoverageFrom: [
    "src/stores/**/*.ts",
    "!src/stores/**/*.test.ts",
  ],
};

export default createJestConfig(config);
