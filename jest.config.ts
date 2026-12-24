import type { Config } from 'jest';

const config: Config = {
  clearMocks: true,

  collectCoverage: true,

  coverageDirectory: 'coverage',

  coveragePathIgnorePatterns: ['/node_modules/', '/__tests__/'],

  coverageProvider: 'v8',

  rootDir: './',

  testMatch: ['**/?(*.)+(spec).[tj]s?(x)'],

  testPathIgnorePatterns: ['/node_modules/'],

  transform: {
    '^.+\\.ts?$': 'ts-jest',
  },
};

export default config;
