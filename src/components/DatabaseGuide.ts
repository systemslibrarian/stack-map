import type { Database, Layer } from '../data/types';

interface DbGuideDeps {
  DATABASES: Database[];
}

const LAYER_LABELS: Record<string, string> = {
  all: 'All',
  relational: 'Relational',
  nosql: 'NoSQL',
  baas: 'BaaS',
  'nosql-baas': 'NoSQL BaaS',
  vector: 'Vector',
  'cache-queue': 'Cache / Queue',
};

const LAYER_ORDER: string[] = ['all', 'relational', 'nosql', 'baas', 'nosql-baas', 'vector', 'cache-queue'];

function layerColor(type: Layer): string {
  switch (type) {
    case 'relational': return 'blue';
    case 'nosql': return 'purple';
    case 'baas': return 'green';
    case 'nosql-baas': return 'amber';
    case 'vector': return 'purple';
    case 'cache-queue': return 'red';
    default: return 'blue';
  }
}

export function mountDatabaseGuide(el: HTMLElement, deps: DbGuideDeps): void {
  let activeFilter: string = 'all';

  function activateFilter(nextFilter: string): void {
    activeFilter = nextFilter;
    render();
  }

  function render(): void {
    el.innerHTML = '';

    const heading = document.createElement('h2');
    heading.className = 'wizard-heading';
    heading.textContent = 'Database guide';
    el.appendChild(heading);

    const subtitle = document.createElement('p');
    subtitle.className = 'guide-subtitle';
    subtitle.textContent = '12 databases with scalability ratings, free tier status, and skip conditions.';
    el.appendChild(subtitle);

    // Filter tabs
    const tabs = document.createElement('div');
    tabs.className = 'db-filter-tabs';
    tabs.setAttribute('role', 'tablist');

    LAYER_ORDER.forEach(key => {
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.id = `db-tab-${key}`;
      tab.className = 'db-filter-tab' + (activeFilter === key ? ' active' : '');
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-selected', String(activeFilter === key));
      tab.setAttribute('aria-controls', 'db-results');
      tab.tabIndex = activeFilter === key ? 0 : -1;
      tab.textContent = LAYER_LABELS[key];
      tab.addEventListener('click', () => activateFilter(key));
      tab.addEventListener('keydown', event => {
        const currentIndex = LAYER_ORDER.findIndex(candidate => candidate === key);
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft' && event.key !== 'Home' && event.key !== 'End') {
          return;
        }

        event.preventDefault();

        let nextIndex = currentIndex;
        if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % LAYER_ORDER.length;
        if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + LAYER_ORDER.length) % LAYER_ORDER.length;
        if (event.key === 'Home') nextIndex = 0;
        if (event.key === 'End') nextIndex = LAYER_ORDER.length - 1;

        const nextKey = LAYER_ORDER[nextIndex];
        activateFilter(nextKey);
      });
      tabs.appendChild(tab);
    });

    el.appendChild(tabs);

    // Database grid
    const grid = document.createElement('div');
    grid.id = 'db-results';
    grid.className = 'db-grid';
    grid.setAttribute('role', 'tabpanel');
    grid.setAttribute('aria-labelledby', `db-tab-${activeFilter}`);

    const filtered = activeFilter === 'all'
      ? deps.DATABASES
      : deps.DATABASES.filter(db => db.type === activeFilter);

    filtered.forEach(db => {
      const card = document.createElement('div');
      card.className = 'db-card';

      const color = layerColor(db.type);

      // Header: name + type badge
      const header = document.createElement('div');
      header.className = 'db-card-header';
      header.innerHTML = `
        <span class="db-name">${db.name}</span>
        <span class="db-type-badge badge-${color}">${LAYER_LABELS[db.type] || db.type}</span>
      `;
      card.appendChild(header);

      // Tagline
      const tagline = document.createElement('p');
      tagline.className = 'db-tagline';
      tagline.textContent = db.tagline;
      card.appendChild(tagline);

      // Capability badges
      const badges = document.createElement('div');
      badges.className = 'db-badges';

      if (db.freeTier) {
        badges.innerHTML += '<span class="cap-badge cap-green">Free tier</span>';
      } else {
        badges.innerHTML += '<span class="cap-badge cap-amber">No free tier</span>';
      }
      if (db.authBuiltIn) {
        badges.innerHTML += '<span class="cap-badge cap-green">Auth built-in</span>';
      }
      if (db.searchBuiltIn) {
        badges.innerHTML += '<span class="cap-badge cap-green">Search built-in</span>';
      }
      if (db.openSource) {
        badges.innerHTML += '<span class="cap-badge cap-default">Open source</span>';
      }
      if (db.selfHostable) {
        badges.innerHTML += '<span class="cap-badge cap-default">Self-hostable</span>';
      }

      card.appendChild(badges);

      // Bars: scalability + dev experience
      const bars = document.createElement('div');
      bars.className = 'db-bars';
      bars.innerHTML = `
        <div class="db-bar-row">
          <span class="bar-label" id="scale-${db.id}">Scalability</span>
          <div class="bar-track" role="meter" aria-labelledby="scale-${db.id}" aria-valuenow="${db.scalability}" aria-valuemin="0" aria-valuemax="5">
            <div class="bar-fill bar-blue" style="width: ${db.scalability * 20}%"></div>
          </div>
          <span class="bar-val">${db.scalability}/5</span>
        </div>
        <div class="db-bar-row">
          <span class="bar-label" id="devexp-${db.id}">Dev experience</span>
          <div class="bar-track" role="meter" aria-labelledby="devexp-${db.id}" aria-valuenow="${db.devExp}" aria-valuemin="0" aria-valuemax="5">
            <div class="bar-fill bar-green" style="width: ${db.devExp * 20}%"></div>
          </div>
          <span class="bar-val">${db.devExp}/5</span>
        </div>
      `;
      card.appendChild(bars);

      // Best for
      const bestFor = document.createElement('p');
      bestFor.className = 'db-best-for';
      bestFor.innerHTML = `<strong>Best for:</strong> ${db.bestFor.slice(0, 3).join(' · ')}`;
      card.appendChild(bestFor);

      // Skip when
      if (db.avoid.length) {
        const skip = document.createElement('p');
        skip.className = 'db-skip';
        skip.innerHTML = `<strong>Skip when:</strong> ${db.avoid[0]}`;
        card.appendChild(skip);
      }

      // Pricing
      const pricing = document.createElement('p');
      pricing.className = 'db-pricing';
      pricing.textContent = db.pricing;
      card.appendChild(pricing);

      grid.appendChild(card);
    });

    el.appendChild(grid);
  }

  render();
}
