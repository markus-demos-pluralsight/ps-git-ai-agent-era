
/** @type {import("jest").Config} */
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  testMatch: ["<rootDir>/src/**/*.test.ts"],
  passWithNoTests: true,
  setupFilesAfterEnv: ["<rootDir>/src/__tests__/setup.ts"],
  moduleFileExtensions: ["ts", "js", "json"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  transformIgnorePatterns: ["node_modules/(?!(prisma|@prisma)/)"],
  coveragePathIgnorePatterns: [
    "/node_modules/",
    "<rootDir>/src/features/.+/.+\\.service\\.ts$",
  ],
};
