// Jest settings for the security-rules tests only (npm run test:rules). They run in plain Node, not in the
// phone-app environment that `npm test` uses.
// babel-preset-expo is installed inside expo's own node_modules, so find it from there.
const expoPreset = require.resolve('babel-preset-expo', { paths: [require.resolve('expo/package.json')] });

module.exports = {
  testEnvironment: 'node',
  testMatch: ['<rootDir>/src/rules/**/*.test.ts'],
  transform: { '^.+\\.tsx?$': ['babel-jest', { presets: [expoPreset] }] },
};
