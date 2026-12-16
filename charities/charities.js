import {esc, url} from '../ui.js';
import {external, countryPaths} from './common.js';

const views = new Map([
  ['map', ['Explore the Map', 'Select a country to see the organizations and services listed there.']],
  ['directory', ['Find a Charity', 'Find local partners and compare reported services. Check current needs with each organization.']],
  ['coordination', ['Coordination Opportunities', 'See where services intersect and what to ask before starting a new project.']],
  ['austin', ['Austin Connections', 'Explore possible introductions between Austin supporters and organizations in West and Central Africa.']]
]);
const href = name => 'charities/'+name;
export const charityTitle = (slug='map') => views.get(slug)?.[0] || 'Page not found';
export function charityView(slug='map') {
  if (!views.has(slug)) return '<section class="wrap section"><h1>Page not found.</h1><a class="textlink" href="#/charities">Find a charity</a></section>';
  return '<section class="charities"><div class="wrap ch-wait" role="status">Loading the charity directory…</div></section>';
}

let pending;
async function load() {
  const res = await fetch(new URL('./data/West_Central_Africa_Directory.json', import.meta.url));
  if (!res.ok) throw new Error('Directory response '+res.status);
  const data = await res.json();
  if (!['entries','area_groups','comparisons','austin_connections'].every(k=>Array.isArray(data[k]))) {
    throw new Error('Unexpected directory format');
  }
  return data;
}
const pages = {
  map: () => import('./map.js').then(m=>m.mountMap),
  directory: () => import('./directory.js?v=map1').then(m=>m.mountDirectory),
  coordination: () => import('./report.js').then(m=>m.mountReport),
  austin: () => import('./austin.js').then(m=>m.mountAustin)
};

const symbols = {
  map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17m6-14v17',
  directory:'M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11',
  coordination:'M15 5a3 3 0 11-6 0 3 3 0 116 0ZM8 18a3 3 0 11-6 0 3 3 0 116 0Zm14 0a3 3 0 11-6 0 3 3 0 116 0ZM10 8l-4 7m8-7 4 7M8 18h8',
  austin:'M15 8l-3-3a4 4 0 00-5.6 0L2 9.5 7.5 15m1.5-6 4-4a4 4 0 015.5 0L23 9.5 18 15m-9-6q2 3 5 0l5 6a2.5 2.5 0 01-3 2.5 2 2 0 01-3.5 1q-1 2-3.5 0L6 15'
};

async function decorate(header) {
  try {
    const paths = await countryPaths();
    if (!header.isConnected) return;
    header.insertAdjacentHTML('beforeend', `<svg class="ch-atlas" aria-hidden="true" viewBox="-280 0 1370 780">
      <defs><pattern id="ch-grid" width="120" height="120" patternUnits="userSpaceOnUse">
        <path d="M0 120V0H120" fill="none" stroke="#afcbd2" stroke-width="2" opacity=".36"/>
      </pattern></defs>
      <path fill="url(#ch-grid)" d="M-280 0H1090V780H-280z"/>
      <g fill="#396568" stroke="#afc9b7" stroke-width="2.2" stroke-linejoin="round">
        ${Object.values(paths).map(d=>`<path d="${esc(d)}"/>`).join('')}
      </g>
      <g fill="none" stroke="#f2ce91" stroke-width="3" stroke-dasharray="9 10">
        <path d="M-280 80Q-50 52 215 248T590 420T1100 280"/>
        <path d="M-280 670Q-40 720 215 248"/>
      </g>
    </svg>`);
  } catch { /* The artwork is optional. Map controls provide their own fallback. */ }
}

function layout(slug,data) {
  const [label,description] = views.get(slug);
  const directory = slug === 'directory';
  const heading = !directory ? esc(label) : esc(data.title || 'West and Central Africa Charity Directory')
    .replace(/^(.+) charity directory$/i, '<span class="ch-kicker">$1</span> Charity Directory');
  const date = new Date(data.as_of+'T00:00:00Z').toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'});
  return `<header class="ch-header">
      <div class="wrap">
        <div class="ch-heading">
          ${directory?'':'<a class="ch-kicker" href="#/charities">West and Central Africa · Charities</a>'}
          <h1>${heading}</h1>
          <p>${esc(description)}</p>
        </div>
        <div class="ch-edition">${esc(date)} edition</div>
      </div>
    </header>
    <div class="wrap">
      <nav class="ch-nav" aria-label="Charity directory">
        ${[...views].map(([name,[title]])=>`<a data-view="${name}" href="#/${href(name)}"${name===slug?' aria-current="page"':''}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${symbols[name]}"/></svg>${title}</a>`).join('')}
      </nav>
      <div id="charity-page"></div>
      <aside class="ch-method">
        <h2>About the directory</h2>
        <p>${esc(data.scope)} The directory does not rate or endorse organizations.
        ${external(data.geography,'UN geographic regions')}</p>
      </aside>
    </div>`;
}

export async function bindCharities(slug='map', params) {
  const section = document.querySelector('#content > .charities');
  if (!section || !views.has(slug)) return;
  try {
    pending ??= load().catch(error=>{pending=undefined;throw error});
    const [data, mount] = await Promise.all([pending, pages[slug]()]);
    if (!section.isConnected) return;
    section.innerHTML = layout(slug,data);
    decorate(section.querySelector('.ch-header .wrap'));
    const page = section.querySelector('#charity-page');
    function syncNav() {
      const state = new URLSearchParams(location.hash.split('?')[1]);
      for (const anchor of section.querySelectorAll('.ch-nav a')) {
        const target = anchor.dataset.view;
        const keys = target==='austin'?[]:['region','country','sector'];
        if (target==='directory' || target==='coordination') keys.push('area');
        const context = Object.fromEntries(keys.filter(k=>state.get(k)).map(k=>[k,state.get(k)]));
        anchor.href = url(href(target),context);
      }
    }
    section.addEventListener('charitychange',syncNav);
    await mount(page, data, params);
    if (section.isConnected) syncNav();
  } catch (error) {
    if (!section.isConnected) return;
    console.error('Charity directory', error);
    section.innerHTML = '<div class="wrap ch-wait" role="alert"><h1>Directory unavailable</h1><p>Check your connection and try again.</p><button class="button primary">Retry</button></div>';
    section.querySelector('button').onclick = () => {
      section.innerHTML='<div class="wrap ch-wait" role="status">Loading the charity directory…</div>';
      bindCharities(slug,params);
    };
  }
}
