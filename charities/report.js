import {esc, url} from '../ui.js';
import {external, copy, saveView, scope, publicUrl} from './common.js';

const route = 'charities/coordination';
const href = filters => esc(url(route, filters));
const keys = ['region', 'country', 'area', 'sector'];
const labels = {region:'Region', country:'Country', area:'Reported area', sector:'Sector'};
const all = {region:'Both regions', country:'All countries', area:'All areas', sector:'All sectors'};
const prompt = 'Confirm the exact location, who is served and when. What support has been promised, and what gap remains?';

function select(key, values, choice) {
  const options = [...new Set(values.filter(Boolean))].sort((a,b) => a.localeCompare(b, 'en'));
  return `<label>${labels[key]}<select name="${key}">
    <option value="">${all[key]}</option>
    ${options.map(v => `<option value="${esc(v)}"${v === choice ? ' selected' : ''}>${esc(v)}</option>`).join('')}
  </select></label>`;
}

function organization(entry, grouped, cases) {
  const number = cases.get(entry.id);
  return `<article>
    <small>${esc(entry.sector)} · ${esc(scope(entry))}</small>
    <h3><a href="${esc(url('charities', {id:entry.id}))}">${esc(entry.org)} <span aria-hidden="true">↗</span></a></h3>
    <p>${esc(entry.service)}</p>
    <p class="ch-report-people"><b>People served</b> ${esc(entry.people)}</p>
    <div class="ch-report-links">
      ${external(entry.source, 'Source')}
      ${grouped && number ? `<a href="${href({case:number})}">Read case ${esc(number)} →</a>` : ''}
    </div>
  </article>`;
}

function card(row, index, cases, single) {
  const isCase = Boolean(row.case);
  const panel = 'ch-details-' + index;
  const open = index === 0;
  const count = row.members.length;
  const link = isCase ? {case:row.case} :
    {view:'groups',country:row.country,area:row.area,sector:row.sector};
  return `<section class="ch-report-item">
    <h2><button type="button" class="ch-report-toggle" aria-expanded="${open}" aria-controls="${panel}">
      <span class="ch-report-number">${isCase ? 'Case ' + esc(row.case) : esc(row.sector)}</span>
      <span class="ch-report-title">${esc(isCase ? row.topic : row.area)}</span>
      <span class="ch-report-place">${esc(isCase ? row.place : row.country)}</span>
      <span class="ch-report-count">${count} ${count === 1 ? 'listing' : 'listings'}</span>
      <span class="ch-report-mark" aria-hidden="true"></span>
    </button></h2>
    <div class="ch-report-panel" id="${panel}" ${open ? '' : 'hidden'}>
      ${isCase ? `<p class="ch-report-reading">${esc(row.comparison)}</p>` : ''}
      <div class="ch-report-members">
        ${row.members.map(entry => organization(entry, !isCase, cases)).join('')}
      </div>
      ${count !== row.entries.length ? '<p>Some referenced listings are unavailable in this edition.</p>' : ''}
      <div class="ch-report-next"><b>What to check together</b><p>${esc(row.question || prompt)}</p></div>
      <div class="ch-report-actions">
        <button type="button" data-summary="${index}">Copy summary</button>
        ${!single ? `<a href="${href(link)}">${isCase ? 'Open case ' + esc(row.case) : 'Open this group'} →</a>` : ''}
      </div>
    </div>
  </section>`;
}

function summary(row) {
  const params = row.case ? {case:row.case} : {view:'groups',country:row.country,area:row.area,sector:row.sector};
  const title = row.case ? `Case ${row.case} · ${row.topic} · ${row.place}` :
    `${row.sector} · ${row.area}, ${row.country}`;
  const link = new URL(url(route, params), location.href);
  return [title, row.comparison,
    ...row.members.map(m => [m.org, m.service, m.people, publicUrl(m.source)].filter(Boolean).join('\n')),
    'What to check together\n' + (row.question || prompt), link.href].filter(Boolean).join('\n\n');
}

export function mountReport(root, data, params) {
  const index = new Map(data.entries.map(entry => [entry.id, entry]));
  const resolve = row => ({...row, members: row.entries.map(id => index.get(id)).filter(Boolean)});
  const comparisons = data.comparisons.map(resolve);
  const areas = data.area_groups.map(resolve);
  const caseById = new Map(comparisons.flatMap(c => c.entries.map(id => [id,c.case])));
  const grouped = params.get('view') === 'groups';
  const single = !grouped && params.get('case');
  const filters = {};
  const choices = key => data.entries.filter(e =>
    (key === 'region' || !filters.region || e.region === filters.region) &&
    (key !== 'area' || !filters.country || e.country === filters.country)
  ).map(e => e[key]);
  for (const key of keys) {
    if (!single && choices(key).includes(params.get(key))) filters[key] = params.get(key);
  }

  const report = document.createElement('div');
  report.className = 'ch-report';
  root.replaceChildren(report);
  let rows, method;

  function render() {
    // Keep all participants together even if a filter matches just one member.
    const matches = row => row.members.some(m => keys.every(key => !filters[key] || m[key] === filters[key]));
    const filteredCases = comparisons.filter(matches);
    const filteredGroups = areas.filter(matches);
    rows = single ? comparisons.filter(c => c.case === single) : grouped ? filteredGroups : filteredCases;
    const name = grouped ? 'shared areas' : 'comparison cases';
    const reset = href(grouped ? {view:'groups'} : {});
    method = grouped ? data.area_group_method :
      'These cases compare public descriptions of related work. Similar services alone do not prove duplication. ' + prompt;
    const control = (isGroup, title, count) =>
      `<a href="${href(isGroup ? {...filters,view:'groups'} : filters)}" ${!single && grouped === isGroup ? 'aria-current="page"' : ''}>
       ${title} <span>${count}</span></a>`;

    report.innerHTML = `
      <div class="ch-report-tools">
        <nav aria-label="Report views">
          ${control(false,'Comparison cases',filteredCases.length)}
          ${control(true,'Shared areas',filteredGroups.length)}
        </nav>
        ${rows.length > 1 ? '<button class="ch-report-print" type="button" data-copy-report>Copy report</button>' : ''}
        ${rows.length ? `<button class="ch-report-print" type="button" data-print>
          <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
           <path d="M5 6V2h10v4M5 14H2V6h16v8h-3M5 11h10v7H5zM14 8.5h2"/>
          </svg>Print ${single ? 'case' : 'report'}</button>` : ''}
      </div>
      <div class="ch-report-paper"><strong>Africa in Austin · ${esc(data.as_of)}</strong>
        <p>${esc(data.scope)}</p><p>${esc(Object.values(filters).join(' · '))}</p></div>
      ${single ? '' : `<div class="ch-report-filters">
        ${keys.map(key => select(key,choices(key),filters[key])).join('')}
        <a href="${reset}">Clear filters</a></div>`}
      <p class="ch-report-method">${esc(method)}</p>
      <div class="ch-report-results">
        ${rows.length ? rows.map((row,i) => card(row,i,caseById,single)).join('') :
          `<div class="ch-report-none">
            <p>${single ? 'This case is unavailable.' : 'No matching ' + name + ' in this edition.'}</p>
            <a href="${reset}">Show all ${name} →</a>
          </div>`}
      </div>`;
  }

  report.addEventListener('change', event => {
    const select = event.target.closest('select');
    if (!select) return;
    if (select.value) filters[select.name] = select.value;
    else delete filters[select.name];
    if (select.name === 'region') {
      delete filters.country;
      if (!choices('sector').includes(filters.sector)) delete filters.sector;
    }
    if (['country','region'].includes(select.name)) delete filters.area;
    saveView(root,route,grouped ? {...filters,view:'groups'} : filters);
    render();
    report.querySelector(`select[name="${select.name}"]`).focus({preventScroll:true});
  });

  report.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-print')) window.print();
    if (button.hasAttribute('data-summary') || button.hasAttribute('data-copy-report')) {
      const all = button.hasAttribute('data-copy-report');
      const selected = all ? rows : [rows[button.dataset.summary]];
      copy([`Africa in Austin · ${data.as_of}`, data.scope, method,
        all && location.href, ...selected.map(summary)].filter(Boolean).join('\n\n'));
    }
    if (button.hasAttribute('aria-controls')) {
      const panel = report.querySelector('#' + button.getAttribute('aria-controls'));
      panel.hidden = !panel.hidden;
      button.setAttribute('aria-expanded', String(!panel.hidden));
    }
  });
  render();
}
