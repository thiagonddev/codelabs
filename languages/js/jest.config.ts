import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import type { Config } from "jest";

const swcConfig = JSON.parse(
  readFileSync(resolve(process.cwd(), ".swcrc"), "utf8"),
);

const config: Config = {
  coverageReporters: ["text", "text-summary", "html", "json", "json-summary"],
  coverageDirectory: "tests/jest/coverage",
  testEnvironment: "node",

  resolver: "<rootDir>/jest.resolver.ts",

  transform: {
    "^.+\\.(?:ts|cts)$": ["@swc/jest", swcConfig],
  },

  notify: true,
};

export default config;