import {esc, url} from '../ui.js';
import {external, copy, compare, scope, choices, options, saveView} from './common.js';

const fields = ['region','country','area','sector'];
const labels = {region:'Region',country:'Country',area:'Service area',sector:'Purpose'};
const prompts = {region:'Both regions',country:'All countries',area:'All areas',sector:'All purposes'};
const fold = text => text.normalize('NFD').replace(/\p{M}/gu,'').replace(/[’‘'ʼ]/g,'').toLowerCase();
const route = (args={}, page='/directory') => esc(url('charities'+page,args));
const sorted = entries => [...entries].sort((a,b)=>compare(a.org,b.org)||compare(a.country,b.country));
const perPage = 12;
const sectorArt = {
  Education:'M2 5l10-4 10 4-10 5L2 5zm4 3v6q6 5 12 0V8M22 5v9',
  Water:'M12 2C10 6 5 10 5 14a7 7 0 1014 0c0-4-5-8-7-12zM9 15q0 2 2 2',
  Environment:'M20 3C6 3 1 10 6 18 14 22 21 16 20 3ZM3 21L15 9',
  Health:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  Protection:'M12 2L4 5v6c0 5 5 9 8 11 3-2 8-6 8-11V5zM9 12l2 2 4-5',
  Food:'M4 3v6q3 4 6 0V3M7 3v18M18 21V3q-5 3-4 10h4',
  Relief:'M2 13h5l4 3h5l4-3q3 1 1 3l-7 5H8l-6-2M12 11L7 6Q6 1 12 4q6-3 5 2z',
  Civic:'M2 8l10-6 10 6zM3 21h18M6 11v7m6-7v7m6-7v7',
  Disability:'M14 4a2 2 0 11-4 0 2 2 0 114 0zM3 8l9 2 9-2M12 10v4l-5 7m5-7 5 7',
  Livelihoods:'M3 7h18v13H3zM8 7V4h8v3M3 11q9 5 18 0M12 12v3',
  Housing:'M2 11L12 2l10 9M5 9v12h5v-7h4v7h5V9'
};
function item(e, group, number, open) {
  const org = esc(e.org), location = esc([scope(e),e.country].join(', '));
  const map = route({country:e.country},'/map');
  const details = [
    `<a href="${map}">View on map</a>`,
    group && `<a href="${route({view:'groups',country:group.country,area:group.area,sector:group.sector},'/coordination')}">See shared area</a>`,
    number && `<a href="${route({case:number},'/coordination')}">Read case ${esc(number)}</a>`,
    `<a href="${route({id:e.id},'/austin')}">Prepare an introduction</a>`,
    `<button type="button" data-copy="${esc(e.id)}">Copy link</button>`
  ];
  return `<article class="ch-entry" data-purpose="${esc(e.sector)}" data-id="${esc(e.id)}">
    <div class="ch-org">
      <span class="ch-badge" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${sectorArt[e.sector]||sectorArt.Civic}"/></svg></span>
      <div><h2>${org}</h2><div class="ch-loc">${location} <span>· ${esc(e.region)}</span></div></div>
    </div>
    <div class="ch-service"><b>${esc(e.sector)}</b><p>${esc(e.service)}</p>
      <p class="ch-audience"><span>For</span> ${esc(e.people)}</p></div>
    <div class="ch-links">${external(e.source,'Source')}${e.website && e.website!==e.source?external(e.website,'Website'):''}</div>
    <button type="button" class="ch-more" aria-expanded="${open}" aria-controls="details-${esc(e.id)}" aria-label="Details for ${org}">Details <span aria-hidden="true"></span></button>
    <div id="details-${esc(e.id)}" class="ch-actions"${open?'':' hidden'}>${details.filter(Boolean).join('')}</div>
  </article>`;
}

export function mountDirectory(root, data, params) {
  const index = sorted(data.entries).map(e=>({
    e, text:fold([e.org,e.id,e.people,e.area,e.service,e.sector,e.country,e.region].join(' '))
  }));
  const cases = new Map(data.comparisons.flatMap(c=>c.entries.map(id=>[id,c.case])));
  const groups = new Map(data.area_groups.flatMap(g=>g.entries.map(id=>[id,g])));
  let id = params.get('id');
  const target = index.find(x=>x.e.id===id);
  const state = {};
  if (params.get('q')) state.q=params.get('q');
  if (params.get('cases')==='1') state.cases='1';
  let pos = Number(params.get('page')) || 1;
  const fieldValues = key => choices(data.entries.filter(e =>
    (key==='region' || !state.region || e.region===state.region) &&
    (key!=='area' || !state.country || e.country===state.country)),key);
  for (const key of fields) if (fieldValues(key).includes(params.get(key))) state[key]=params.get(key);
  const filterForm = `<form class="ch-search" role="search" aria-label="Find a charity">
    <div class="ch-fields">
      <label class="ch-field ch-keyword">Search the directory
        <span><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>
        <input name="q" type="search" placeholder="Name, service or community" value="${esc(state.q)}"></span>
      </label>
      ${fields.map(k=>`<label class="ch-field">${labels[k]}<select name="${k}">${options(fieldValues(k),prompts[k],state[k])}</select></label>`).join('')}
    </div>
    <div class="ch-meta">
      <span role="status" class="ch-total"></span>
      <label><input type="checkbox" name="cases"${state.cases?' checked':''}> Has a coordination case</label>
      <button type="reset">Clear filters</button>
    </div>
    </form>`;
  root.innerHTML = `<div class="ch-directory">
    ${target?'':filterForm}
    <div class="ch-list" tabindex="-1"></div>
    <p class="ch-caution">These public descriptions may cover past work. Confirm current services and funding needs directly with the organization.</p>
    </div>`;
  const list = root.querySelector('.ch-list');
  const form = root.querySelector('form');
  function writeState(replace) {
    const args = {...state};
    if (pos>1) args.page=pos;
    if (id) args.id=id;
    saveView(root,'charities/directory',args,replace);
  }
  function draw() {
    if (target) {
      const e=target.e;
      list.innerHTML = `<div class="ch-back"><a href="${route(state)}">← Find a Charity</a><span>Listing ${esc(e.id)}</span></div>`+
        item(e,groups.get(e.id),cases.get(e.id),true);
      return;
    }
    const query = fold(state.q||'').trim().split(/\s+/);
    const matches = index.filter(({e,text}) =>
      fields.every(k=>!state[k] || e[k]===state[k]) &&
      (!state.cases || cases.has(e.id)) && query.every(w=>text.includes(w)));
    const pages = Math.ceil(matches.length/perPage);
    if (!Number.isInteger(pos)||pos<1||pos>pages) pos=1;
    const rows = matches.slice((pos-1)*perPage,pos*perPage);
    const countries = new Set(matches.map(x=>x.e.country)).size;
    form.querySelector('.ch-total').textContent =
      matches.length+(matches.length===1?' listing':' listings')+' · '+countries+
      (countries===1?' country':' countries');
    list.innerHTML = (id?'<p class="ch-caution" role="status">This listing could not be found. Browse the directory below.</p>':'')+
      (rows.length ? rows.map(({e})=>item(e,groups.get(e.id),cases.get(e.id),false)).join('') :
        '<div class="ch-nomatches"><h2>No matching listings</h2><p>Try another term or clear the filters.</p><button type="button" class="button outline" data-reset>Show all listings</button></div>')+
      (pages>1?`<nav class="ch-pager" aria-label="Directory pages">
        <button type="button" data-page="${pos-1}" ${pos===1?'disabled':''}>← Previous</button>
        <span>Page ${pos} of ${pages}</span>
        <button type="button" data-page="${pos+1}" ${pos===pages?'disabled':''}>Next →</button></nav>`:'');
  }
  function change(replace = false) {
    id=null;
    pos=1;
    const q = form.elements.q.value;
    if (q) state.q=q; else delete state.q;
    if (form.elements.cases.checked) state.cases='1'; else delete state.cases;
    for (const k of fields) {
      const el = form.elements[k];
      const values = fieldValues(k);
      if (el.value && values.includes(el.value)) state[k]=el.value; else delete state[k];
      if (k!=='region') el.innerHTML=options(values,prompts[k],state[k]);
    }
    draw();
    writeState(replace);
  }
  if (form) {
    form.onsubmit = event=>event.preventDefault();
    let editing = false;
    form.elements.q.oninput = () => {
      change(editing);
      editing = true;
    };
    form.elements.q.onblur = () => { editing = false };
    form.onchange = event=>{if (event.target.name!=='q') change()};
    form.onreset = event=>{
      event.preventDefault();
      form.elements.q.value='';
      form.elements.cases.checked=false;
      fields.forEach(k=>form.elements[k].value='');
      change();
      form.elements.q.focus();
    };
  }
  list.onclick = event=>{
    const b = event.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-reset')) form.reset();
    if (b.dataset.page) {
      pos=Number(b.dataset.page);
      draw();
      writeState();
      list.focus({preventScroll:true});
      list.scrollIntoView({block:'start'});
    }
    if (b.dataset.copy) copy(new URL(url('charities',{id:b.dataset.copy}),location.href).href);
    if (b.classList.contains('ch-more')) {
      const open = b.getAttribute('aria-expanded')==='true';
      b.setAttribute('aria-expanded',String(!open));
      document.getElementById(b.getAttribute('aria-controls')).hidden=open;
    }
  };
  draw();
}
