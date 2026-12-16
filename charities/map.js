import {esc, url} from '../ui.js';
import {countryPaths, saveView, scope as area} from './common.js';

// Label positions on the projected country shapes, never locations of services.
// Optional second pair places a callout offshore for a narrow or island country.
const labels = {
  AO:[710,658], BF:[410,261,'B. Faso'], BJ:[471,310,543,413], CD:[804,493,'DR Congo'],
  CF:[771,351,'C.A.R.'], CG:[687,452,'Congo'], CI:[343,340,336,465],
  CM:[629,381], CV:[44,198,143,91], GA:[615,465], GH:[413,342,383,507],
  GM:[187,248,134,249], GN:[262,295,184,353], GQ:[599,439,553,601],
  GW:[190,274,155,303], LR:[269,352,267,428], ML:[399,166], MR:[261,154],
  NE:[581,182], NG:[548,314], SL:[244,325,216,391], SN:[195,219],
  ST:[538,460,445,553], TD:[737,201], TG:[449,323,470,461]
};
const scale = [
  [0,'0','#e1e2da'], [1,'1–2','#c4e3d8'], [3,'3–5','#86c3b4'],
  [6,'6–7','#357d76'], [8,'8+','#18535a']
];
const listingCount = n => n + (n === 1 ? ' listing' : ' listings');
const sorted = arr => [...new Set(arr)].sort((a,b) => a.localeCompare(b, 'en'));
const empty = 'No matching listings in this directory.';

function shape({iso, country, rows}, path, selected) {
  const [x,y,dx,dy] = labels[iso];
  const leader = typeof dx === 'number';
  const name = typeof dx === 'string' ? dx : country;
  const n = rows.length;
  const color = scale.filter(([min]) => n >= min).at(-1)[2];
  const description = country + ' · ' + (n ? listingCount(n) : empty);
  return `<g role="button" tabindex="0" data-iso="${esc(iso)}" aria-pressed="${selected}"
    aria-label="${esc(description)}" class="ch-map-shape">
    <title>${esc(description)}</title>
    <path class="ch-map-land" d="${esc(path)}" fill="${color}"/>
    ${leader ? `<path class="ch-map-line" d="M${x} ${y}L${dx} ${dy}"/>` : ''}
    <g class="ch-map-label${leader ? ' ch-map-callout' : ''}" transform="translate(${leader ? dx : x} ${leader ? dy : y})"
      style="--land:${color}"
      fill="${leader || n < 6 ? '#162e3d' : '#fffdf6'}">
      ${leader ? `<rect x="-19" y="-17" width="38" height="34" rx="9" fill="${color}"/>` : ''}
      <text class="ch-map-count" text-anchor="middle" y="${leader ? 8 : 1}"
        fill="${n < 6 ? '#162e3d' : '#fffdf6'}">${n}</text>
      <text class="ch-map-name" text-anchor="${leader ? 'end' : 'middle'}"
        x="${leader ? -24 : 0}" y="${leader ? 6 : 20}">${esc(name)}</text>
      <text class="ch-map-code" x="${leader ? -30 : 0}" y="${leader ? 9 : 26}" text-anchor="${leader ? 'end' : 'middle'}">${esc(iso)}</text>
    </g></g>`;
}

function panel(countries, active, params) {
  if (!active) return `<header><h3>Countries</h3><span>Listings</span></header>
    <div class="ch-map-scroll">${countries.map(({iso, country, rows}) =>
      `<button class="ch-map-row" type="button" data-iso="${esc(iso)}"><span>${esc(country)}</span><small aria-hidden="true">${esc(iso)}</small>
        <strong>${rows.length}</strong><span aria-hidden="true">›</span></button>`).join('')}</div>`;
  const {country, rows} = active;
  const target = rows.length ? params : {country};
  const sectors = sorted(rows.map(e => e.sector));
  return `<header><button type="button" data-clear>← Clear selection</button>
      <span>${listingCount(rows.length)}</span></header>
    <div class="ch-map-scroll ch-map-details">
      <h3>${esc(country)}</h3>
      ${rows.length ? `<p><b>Reported areas</b><br>${esc(sorted(rows.map(area)).join(', '))}</p>
        <ul class="ch-map-totals" aria-label="Listings by purpose">${sectors.map(s =>
          `<li>${esc(s)} <b>${rows.filter(e => e.sector === s).length}</b></li>`).join('')}</ul>`
      : `<p>${empty}</p><button type="button" data-reset>Reset filters</button>`}
      <nav aria-label="Country links">
        <a href="${esc(url('charities',target))}">${rows.length ? 'Directory' : 'All country listings'} →</a>
        <a href="${esc(url('charities/coordination',target))}">${rows.length ? 'Coordination' : 'All country cases'} →</a>
      </nav>
      ${rows.map(e => `<a class="ch-map-listing" href="${esc(url('charities',{id:e.id}))}">
        ${esc(e.org)}<small>${esc(e.sector)} · ${esc(area(e))}</small></a>`).join('')}
    </div>`;
}

export function mountMap(root, data, params) {
  const entries = data.entries;
  const countries = sorted(entries.map(e => e.country)).map(country => {
    const all = entries.filter(e => e.country === country);
    return {country, all, iso: all[0].id.slice(0,2)};
  });
  const fields = {region:'Region', sector:'Purpose'};
  const filters = {};
  let active = countries.find(c => c.country === params.get('country'));
  let paths, unavailable = false;
  root.innerHTML = `<div class="ch-map-controls">${Object.entries(fields).map(([key,label]) => {
    const values = sorted(entries.map(e => e[key]));
    if (values.includes(params.get(key))) filters[key] = params.get(key);
    return `<label>${label}<select name="${key}"><option value="">All ${label.toLowerCase()}s</option>
      ${values.map(v => `<option${v === filters[key] ? ' selected' : ''}>${esc(v)}</option>`).join('')}
    </select></label>`;
  }).join('')}
  <button type="button" data-reset>Reset filters</button>
  <span class="ch-map-result" role="status"></span></div>
  <div class="ch-map-grid">
    <div class="ch-map-figure">
      <button class="ch-map-skip" type="button">Skip to country panel</button>
      <div class="ch-map-canvas"></div>
      <div class="ch-map-legend"><b>Directory listings</b>
        ${scale.map(([,text,color]) => `<span><i style="background:${color}"></i>${text}</span>`).join('')}
      </div>
    </div>
    <section class="ch-map-panel" aria-label="Country directory"></section>
  </div>
  <p class="ch-map-note">Select a country on the map or in the list. Counts include national listings and those without a specified area. Zero means no matching listings in this directory. Counts do not measure need or service coverage. Boundaries from <a href="https://www.naturalearthdata.com/">Natural Earth</a>.</p>`;
  const canvas = root.querySelector('.ch-map-canvas');
  const sidebar = root.querySelector('.ch-map-panel');
  root.querySelector('.ch-map-skip').onclick = () => sidebar.querySelector('button').focus();
  const current = () => ({...(active ? {country:active.country} : {}),...filters});

  function draw() {
    if (!paths) {
      canvas.innerHTML = unavailable
        ? '<p>Map unavailable. Choose a country from the list.<br><button type="button" data-retry>Retry map</button></p>'
        : '<p>Loading map…</p>';
      return;
    }
    canvas.innerHTML = `<svg viewBox="0 0 960 780" role="group" aria-label="West and Central Africa, directory listings by country">
      <text x="145" y="684" class="ch-map-ocean" aria-hidden="true">Atlantic Ocean</text>
      ${countries.map(c => shape(c,paths[c.iso],c === active)).join('')}
    </svg>`;
  }

  function update(write = true) {
    let total = 0;
    for (const c of countries) {
      c.rows = c.all.filter(e => Object.entries(filters).every(([k,v]) => e[k] === v));
      total += c.rows.length;
    }
    const matched = countries.filter(c => c.rows.length).length;
    root.querySelector('.ch-map-result').textContent = total
      ? listingCount(total) + ' across ' + matched + (matched === 1 ? ' country' : ' countries')
      : empty;
    root.querySelector('[data-reset]').disabled = !Object.keys(filters).length;
    draw();
    sidebar.innerHTML = panel(countries, active, current());
    if (write) {
      saveView(root, 'charities/map', current());
    }
  }

  async function load() {
    unavailable = false;
    draw();
    try {
      const result = await countryPaths();
      const codes = new Set(countries.map(c => c.iso));
      if (codes.size !== countries.length || countries.some(({iso,all}) =>
        !labels[iso] || typeof result[iso] !== 'string' || !all.every(e => e.id.startsWith(iso+'-'))))
        throw Error('Unmatched country code');
      paths = result;
    } catch {
      unavailable = true;
    }
    if (canvas.isConnected) draw();
  }

  root.onchange = event => {
    const {name,value} = event.target;
    if (!Object.hasOwn(fields,name)) return;
    if (value) filters[name] = value;
    else delete filters[name];
    update();
  };
  root.onkeydown = event => {
    if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('.ch-map-shape')) {
      event.preventDefault();
      event.target.dispatchEvent(new MouseEvent('click', {bubbles:true}));
    }
  };
  root.onclick = event => {
    const target = event.target.closest('[data-iso],[data-clear],[data-reset],[data-retry]');
    if (!target) return;
    if (target.hasAttribute('data-retry')) return load();
    if (target.hasAttribute('data-reset')) {
      root.querySelectorAll('select').forEach(select => {
        delete filters[select.name];
        select.value = '';
      });
      update();
      root.querySelector('select').focus();
      return;
    }
    const previous = active;
    active = countries.find(c => c.iso === target.dataset.iso);
    update();
    sidebar.querySelector(active ? '[data-clear]' : `[data-iso="${previous.iso}"]`).focus();
  };
  update(false);
  load();
}
