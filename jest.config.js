// force timezone to UTC to allow tests to work regardless of local timezone
// generally used by snapshots, but can affect specific tests
process.env.TZ = 'UTC';

const path = require('path');
const base = require('./.config/jest.config');
const { grafanaESModules, nodeModulesToTransform } = require('./.config/jest/utils');

module.exports = {
  // Jest configuration provided by Grafana scaffolding
  ...base,
  // Since @grafana/* 13.4, @grafana/data loads @react-hookz/web (ESM only) and
  // the .mjs builds of d3-interpolate/d3-color. The scaffold's list doesn't
  // name the first, and its transform rule doesn't match `.mjs`; extended here
  // rather than in .config/, which create-plugin manages.
  transformIgnorePatterns: [nodeModulesToTransform([...grafanaESModules, '@react-hookz/web'])],
  transform: {
    ...base.transform,
    '^.+\\.mjs$': base.transform['^.+\\.(t|j)sx?$'],
  },
  moduleNameMapper: {
    ...base.moduleNameMapper,
    '\\.(png|jpe?g|gif|svg)$': path.resolve(__dirname, 'jest-mocks', 'fileMock.js'),
  },
};
