import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { openNewsDatabase } from './news-collector.mjs';
import { dashboardData, renderDashboard, createDashboardServer } from './dashboard.mjs';

test('dashboard handles an empty database and escapes article titles', () => {
  const db = openNewsDatabase(':memory:');
  try {
    const data = dashboardData(db);
    assert.equal(data.articles.length, 0);
    data.articles.push({ title: '<script>example</script>', url: 'javascript:alert(1)', source: 'Test', published_at: 'today' });
    const html = renderDashboard(data);
    assert.match(html, /&lt;script&gt;example/);
    assert.doesNotMatch(html, /href="javascript:/);
  } finally { db.close(); }
});

test('dashboard serves HTML', async () => {
  const db = openNewsDatabase(':memory:');
  const server = createDashboardServer(db);
  try {
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const response = await fetch(`http://127.0.0.1:${server.address().port}/`);
    assert.equal(response.status, 200);
    assert.match(await response.text(), /News dashboard/);
  } finally {
    await new Promise(resolve => server.close(resolve));
    db.close();
  }
});
