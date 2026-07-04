const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const dashboardPath = path.join(__dirname, '..', 'src', 'frontend', 'dashboard.html');
const dashboardHtml = fs.readFileSync(dashboardPath, 'utf8');

test('dashboard includes a structured overview tile grid for the portal start page', () => {
  assert.match(dashboardHtml, /dashboard-overview-grid/);
  assert.match(dashboardHtml, /dashboard-module-tile/);
  assert.match(dashboardHtml, /Praktische Schnellübersicht/);
});
