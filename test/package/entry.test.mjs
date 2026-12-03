import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import installDOM from 'jsdom-global';

test('ESM and CommonJS expose the same working release', async (context) => {
  context.after(installDOM('<main></main>'));
  const { default: OrgChart } = await import('@dabeng/orgchartjs');
  assert.equal(OrgChart, createRequire(import.meta.url)('@dabeng/orgchartjs'));

  const container = document.querySelector('main');
  const chart = new OrgChart(container, {
    data: { id: 'team', name: 'Team', children: [{ id: 'design', name: 'Design' }] }
  });
  assert.deepEqual(chart.getHierarchy(), { id: 'team', children: [{ id: 'design' }] });
  chart.destroy();
  assert.equal(container.querySelector('.orgchart'), null);
});