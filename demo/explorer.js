const entries = [...document.querySelectorAll('section ol a[href$=".html"]')].map(link => ({
  id: link.getAttribute('href').replace(/\.html$/, ''),
  label: link.textContent.trim(),
}));

const categories = {
  Data: ['local-datasource', 'flat-datasource', 'ul-datasource', 'ajax-datasource', 'ondemand-loading-data', 'reload-data'],
  Layout: ['bottom2top', 'left2right', 'right2left', 'vertical-level', 'data-prop-hybrid', 'data-prop-compact', 'level-offset', 'nodes-of-different-widths', 'responsive-design', '10000-nodes'],
  Navigation: ['pan-zoom', 'minimap', 'toggle-sibs-resp', 'default-collapsed', 'expand-to-given-depth', 'center-on-selected-node', 'filter-node', 'report-path', 'get-related-nodes'],
  Editing: ['edit-chart', 'edit-hybrid-chart', 'drag-drop', 'drag-drop-hybrid-chart', 'get-hierarchy', 'get-flat-datasource'],
  Customization: ['color-coded', 'option-createNode', 'custom-template', 'custom-icons'],
  Export: ['export-chart', 'export-chart-pdf', 'export-chart-with-pictures'],
  'Family trees': ['family-tree', 'family-tree-with-flat-datasource', 'familytree-custom-properties'],
  Integration: ['integrate-map'],
  Combinations: ['options-hybrid-navigation', 'options-compact-drag', 'options-horizontal-template', 'options-export-navigation'],
};

document.body.innerHTML = `
  <div class="explorer">
    <aside class="sidebar" id="sidebar">
      <div class="brand"><strong>OrgChart</strong><span>Demo explorer</span></div>
      <label class="search-label" for="demo-search">Search examples</label>
      <input id="demo-search" type="search" placeholder="Search examples">
      <nav aria-label="Examples"></nav>
    </aside>
    <main class="content">
      <header class="toolbar">
        <button id="menu" type="button" aria-controls="sidebar" aria-expanded="true">Demos</button>
        <span>Examples / <span id="breadcrumb"></span></span>
        <a id="open-demo" target="_blank" rel="noopener">Open demo ↗</a>
      </header>
      <div class="page">
        <h1 id="demo-title"></h1>
        <p id="description" class="description"></p>
        <section class="panel preview-panel" aria-label="Live demo">
          <div class="panel-heading"><h2>Live demo</h2><span>Interactive example</span></div>
          <iframe id="preview" title="Demo preview"></iframe>
        </section>
        <section class="panel source-panel" aria-label="Example source code">
          <div class="panel-heading"><div><h2>Source code</h2><span id="source-name"></span></div>
            <button type="button" id="copy">Copy code</button></div>
          <div class="source-tabs" aria-label="Source files">
            <button type="button" id="example-source" aria-pressed="true">Example</button>
            <button type="button" id="adapter-source" aria-pressed="false" hidden>Framework adapter</button>
          </div>
          <p class="source-hint">The example contains the markup, configuration and interaction code used in the preview.</p>
          <p id="source-status" role="status"></p>
          <pre tabindex="0"><code id="source"></code></pre>
        </section>
      </div>
    </main>
  </div>`;

const nav = document.querySelector('nav');
const search = document.querySelector('#demo-search');
const title = document.querySelector('#demo-title');
const breadcrumb = document.querySelector('#breadcrumb');
const description = document.querySelector('#description');
let preview = document.querySelector('#preview');
const openDemo = document.querySelector('#open-demo');
const source = document.querySelector('#source');
const sourceName = document.querySelector('#source-name');
const status = document.querySelector('#source-status');
const copy = document.querySelector('#copy');
const menu = document.querySelector('#menu');
const sidebar = document.querySelector('#sidebar');
if (document.body.dataset.home) {
  const home = document.createElement('a');
  home.href = document.body.dataset.home;
  home.textContent = 'Framework example';
  document.querySelector('.toolbar').insertBefore(home, openDemo);
}
const exampleSource = document.querySelector('#example-source');
const adapterSource = document.querySelector('#adapter-source');
adapterSource.hidden = !document.body.dataset.adapter;
const assigned = new Set(Object.values(categories).flat());
categories.Other = entries.filter(entry => !assigned.has(entry.id)).map(entry => entry.id);

for (const [category, ids] of Object.entries(categories)) {
  const group = document.createElement('section');
  group.className = 'nav-group';
  const heading = document.createElement('h2');
  heading.textContent = category;
  group.append(heading);
  for (const id of ids) {
    const entry = entries.find(item => item.id === id);
    if (!entry) continue;
    const link = document.createElement('a');
    link.href = `${location.pathname}${location.search}#${id}`;
    link.dataset.id = id;
    link.textContent = entry.label;
    group.append(link);
  }
  if (group.querySelector('a')) nav.append(group);
}

search.addEventListener('input', () => {
  const query = search.value.trim().toLowerCase();
  for (const group of nav.querySelectorAll('.nav-group')) {
    for (const link of group.querySelectorAll('a')) {
      link.hidden = !`${link.textContent} ${link.dataset.id}`.toLowerCase().includes(query);
    }
    group.hidden = !group.querySelector('a:not([hidden])');
  }
});

menu.addEventListener('click', () => {
  sidebar.classList.toggle('collapsed');
  menu.setAttribute('aria-expanded', String(!sidebar.classList.contains('collapsed')));
});

let request;
let adapterRequest;
let exampleCode = '';
let exampleError = '';
let currentFilename = '';
let sourceSelection = 'example';

function selectExampleSource() {
  adapterRequest?.abort();
  sourceSelection = 'example';
  exampleSource.setAttribute('aria-pressed', 'true');
  adapterSource.setAttribute('aria-pressed', 'false');
  sourceName.textContent = currentFilename;
  source.textContent = exampleCode;
  status.textContent = exampleError || (exampleCode ? '' : 'Loading source…');
  copy.disabled = !exampleCode;
}

exampleSource.addEventListener('click', selectExampleSource);
adapterSource.addEventListener('click', async () => {
  adapterRequest?.abort();
  adapterRequest = new AbortController();
  const signal = adapterRequest.signal;
  sourceSelection = 'adapter';
  exampleSource.setAttribute('aria-pressed', 'false');
  adapterSource.setAttribute('aria-pressed', 'true');
  sourceName.textContent = document.body.dataset.adapterName;
  source.textContent = '';
  status.textContent = 'Loading source…';
  copy.disabled = true;
  try {
    const response = await fetch(document.body.dataset.adapter, { signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const code = await response.text();
    if (signal.aborted) return;
    source.textContent = code;
    status.textContent = '';
    copy.disabled = false;
  } catch (error) {
    if (!signal.aborted) status.textContent = `Unable to load source: ${error.message}`;
  }
});

async function showDemo() {
  const id = location.hash.slice(1).replace(/^\//, '');
  const entry = entries.find(item => item.id === id) || entries.find(item => item.id === 'local-datasource') || entries[0];
  if (!entry) {
    status.textContent = 'No examples were found.';
    return;
  }
  request?.abort();
  request = new AbortController();
  const signal = request.signal;
  for (const link of nav.querySelectorAll('a')) {
    if (link.dataset.id === entry.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  title.textContent = entry.label;
  breadcrumb.textContent = entry.label;
  description.textContent = 'Loading example description…';
  const filename = `${entry.id}.html`;
  currentFilename = filename;
  exampleCode = '';
  exampleError = '';
  selectExampleSource();
  const nextPreview = document.createElement('iframe');
  nextPreview.id = 'preview';
  nextPreview.title = `${entry.label} demo`;
  nextPreview.src = filename;
  preview.replaceWith(nextPreview);
  preview = nextPreview;
  openDemo.href = filename;
  try {
    const sourcePath = document.body.dataset.sourceRoot
      ? `${document.body.dataset.sourceRoot}${filename}.txt`
      : filename;
    const response = await fetch(sourcePath, { signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const code = await response.text();
    if (signal.aborted) return;
    const parsed = new DOMParser().parseFromString(code, 'text/html');
    description.textContent = parsed.querySelector('.demo-notes p')?.textContent.trim() || entry.label;
    exampleCode = code;
    if (sourceSelection === 'example') {
      source.textContent = code;
      status.textContent = '';
      copy.disabled = false;
    }
  } catch (error) {
    if (signal.aborted) return;
    description.textContent = entry.label;
    exampleError = `Unable to load source: ${error.message}`;
    if (sourceSelection === 'example') status.textContent = exampleError;
  }
}

copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(source.textContent);
    status.textContent = 'Copied';
  } catch (error) {
    status.textContent = `Unable to copy source: ${error.message}`;
  }
});
window.addEventListener('hashchange', showDemo);
showDemo();
