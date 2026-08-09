export default {
  displayName: 'shipments',

  preset: '../../../jest.preset.js',

  setupFilesAfterEnv: [
    '../../../jest.setup.ts',
  ],

  testEnvironment: 'jsdom',

  coverageDirectory:
    '../../../coverage/libs/feature/shipments',

  transform: {
    '^.+\\.(ts|mjs|js|html)$': [
      'jest-preset-angular',
      {
        tsconfig:
          '<rootDir>/tsconfig.spec.json',
        stringifyContentPathRegex:
          '\\.(html|svg)$',
        isolatedModules: true,
      },
    ],
  },

  transformIgnorePatterns: [
    'node_modules/(?!(@angular|rxjs|jest-preset-angular)/)',
  ],

  moduleFileExtensions: [
    'ts',
    'html',
    'js',
    'mjs',
    'json',
  ],

  testMatch: [
    '<rootDir>/src/**/*.spec.ts',
  ],

  moduleNameMapper: {
    '^@ops/data-access$':
      '<rootDir>/../../data-access/src/index.ts',

    '^@ops/ui$':
      '<rootDir>/../../ui/src/index.ts',
  },
};