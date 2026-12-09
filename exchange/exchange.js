import { categories, opportunities } from './catalog.js';
import { $, esc, url, btn, link, eyebrow } from '../ui.js';
import { exchangeForm, bindExchangeForm } from './forms.js';

const root = '#/exchange';
const directory = 'exchange/browse';
const previewNotice = '<strong>Concept preview.</strong> Listings are illustrative examples, not verified offers from actual companies. Live submissions and transactions are not yet open.';
const partnershipNote = 'These examples concern operating and commercial partnerships. The Exchange is not an investment adviser, securities broker, or crowdfunding portal. Regulated activities require separate, appropriately qualified professionals.';
const symbols = {
  'texas-exporters': '<path d="M3 12h15m-5-5 5 5-5 5M4 5v3m0 8v3"/>',
  'african-producers': '<path d="M21 12H6m5-5-5 5 5 5m9-12v3m0 8v3"/>',
  'technology-needs': '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 3v4m4-4v4m-4 10v4m4-4v4M3 10h4m-4 4h4m10-4h4m-4 4h4"/>',
  'strategic-partnerships': '<path d="m9 15 6-6m-2-2 2-2a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-5 0m-1 2-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 5 0"/>'
};
const icon = id => `<svg class="ex-symbol" aria-hidden="true" viewBox="0 0 24 24">${symbols[id]}</svg>`;
const getCategory = id => categories.find(c => c.id === id);
const getListing = id => opportunities.find(o => o.id === id);
const status = '<span class="ex-status">Illustrative opportunity</span>';

function crumbs(last) {
  return `<nav class="ex-crumb" aria-label="Breadcrumb"><a href="#/">Home</a><span>/</span><a href="${root}">Business Exchange</a>${last ? `<span>/</span>${esc(last)}` : ''}</nav>`;
}

function categoryCards() {
  return categories.map(c => {
    const count = opportunities.filter(o => o.category === c.id).length;
    return `<article class="ex-category ${c.id}">
      <div class="ex-card-top">${icon(c.id)}<span>${count} listings</span></div>
      <p class="ex-direction">${esc(c.direction)}</p><h3>${esc(c.title)}</h3>
      <p>${esc(c.description)}</p>${link(esc(c.action),url(directory,{category:c.id}))}
    </article>`;
  }).join('');
}

function hero() {
  return `<section class="ex-hero"><div class="wrap ex-hero-inner"><div>
    ${eyebrow('Texas–Africa Business Opportunities Exchange')}
    <h1>Two markets.<br><em>New opportunities.</em></h1>
    <p>Connecting Texas businesses with African markets, African producers with American buyers, and entrepreneurs on both continents with the technology, expertise, and relationships they need to grow.</p>
    <div class="actions">${btn('Explore Opportunities',url(directory),'light')}${link('Submit an Opportunity',root+'/submit','herolink')}</div></div>
    <figure><img src="exchange/atlantic.svg" alt="Map showing illustrative routes between Texas and West Africa across the Atlantic Ocean"></figure>
  </div></section><div class="ex-banner"><p class="wrap">${previewNotice}</p></div>`;
}

const process = [
  ['Discover or submit an opportunity.','Explore opportunities in trade, distribution, technology, and business partnerships, or tell us what your company needs.'],
  ['Assess commercial fit.','Our proposed process starts with clarifying requirements, reviewing relevant capabilities, and identifying potential matches.'],
  ['Make the connection.','Arrange an introduction or exploratory meeting when both parties agree that it makes sense.'],
  ['Develop the business.','Support sourcing, implementation, representation, or coordination with qualified service providers under a separately agreed contract.']
];
const services = [
  ['Commercial representation','An agreed retainer or commission for representing a manufacturer or technology supplier in a new market.'],
  ['Sourcing and procurement','Project fees or trading margins for identifying suppliers and coordinating purchases.'],
  ['Market entry','Paid market assessments, product positioning, buyer research, and distributor development.'],
  ['Technology implementation','Consulting, setup, licensing, training, and ongoing technical support.'],
  ['Commercial introductions','Agreed service fees for qualified business introductions where permitted. The Exchange does not earn securities transaction-based compensation.'],
  ['Logistics coordination','Coordination fees for working with qualified freight, customs, and fulfillment providers. Those providers handle regulated services.']
];

function howItWorks() {
  return `<section class="wrap section"><h2>How the Exchange works.</h2>
    <ol class="steps">${process.map(([h,p])=>`<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>
    <details class="ex-terms"><summary>How Africa in Austin earns revenue</summary>
    <p>Browsing and inquiries are free in the proposed model. Paid work would begin under a separately negotiated agreement.</p>
    <dl>${services.map(([h,p])=>`<dt>${h}</dt><dd>${p}</dd>`).join('')}</dl>
    <p>Introductions, sales, financing, government access, and returns are never guaranteed.</p></details></section>
    <section class="ask"><div class="wrap"><div><h2>Discuss an opportunity.</h2>
    <p>We aim to help businesses find the right people, understand the opportunity, and take the next step with clear expectations.</p></div>
    ${btn('Discuss an opportunity','#/contact?type=exchange','light')}</div></section>`;
}

const marketNames = ['Texas','United States','Nigeria','Ghana','West Africa'];
const distinct = items => [...new Set(items)].sort((a,b)=>a.localeCompare(b));
const industries = distinct(opportunities.map(o=>o.industry));
const partners = distinct(opportunities.flatMap(o=>o.partnerTypes));

function marketTags(o) {
  const locations = [o.market,o.originMarket,...o.targetMarkets].join(' ');
  return marketNames.filter(m => locations.includes(m) ||
    (m === 'West Africa' && /Nigeria|Ghana/.test(locations)) ||
    (m === 'United States' && locations.includes('Texas')));
}
function selectField(key,label,options,selected) {
  return `<label for="ex-${key}">${label}<select id="ex-${key}" name="${key}">
    <option value="">All ${label.toLowerCase()}</option>${options.map(([value,title])=>
      `<option value="${esc(value)}"${value===selected?' selected':''}>${esc(title)}</option>`).join('')}
    </select></label>`;
}
const same = list => list.map(v=>[v,v]);
const filterOptions = { category: categories.map(c=>c.id), market: marketNames, industry: industries, partner: partners };
function directoryParams(params) {
  const clean = {};
  for (const [key,options] of Object.entries(filterOptions)) {
    if (options.includes(params.get(key))) clean[key]=params.get(key);
  }
  if (params.get('q')?.trim()) clean.q=params.get('q').trim();
  if (params.get('view')==='list') clean.view='list';
  return clean;
}
function browser(params,standalone) {
  const f=directoryParams(params);
  return `<section class="ex-directory"><div class="wrap section">
    ${standalone?crumbs('Directory'):''}
    <div class="sectionhead"><div>${standalone?'<h1>Opportunity directory.</h1>':'<h2>Opportunity directory.</h2>'}
    <p>${previewNotice}</p></div>${link('Submit an Opportunity',root+'/submit')}</div>
    <form class="ex-filters" id="ex-filters" role="search" aria-label="Search and filter opportunities">
      <label for="ex-q" class="ex-search">Search opportunities<input type="search" id="ex-q" name="q" value="${esc(f.q)}" placeholder="Search by product, market, or capability"></label>
      ${selectField('category','Categories',categories.map(c=>[c.id,c.title]),f.category).replace('All categories','All opportunities')}
      ${selectField('market','Markets',same(marketNames),f.market)}
      ${selectField('industry','Industries',same(industries),f.industry)}
      ${selectField('partner','Partner types',same(partners),f.partner)}
    </form>
    <div id="ex-category-info"></div><div class="ex-resultbar"><div><strong id="ex-count" role="status"></strong>
    <button type="button" class="ex-reset" id="ex-reset">Reset filters</button></div>
    <div class="ex-view" role="group" aria-label="Directory layout"><button data-layout="cards" type="button">Cards</button><button data-layout="list" type="button">List</button></div></div>
    <div id="ex-results"></div></div></section>`;
}
function categoryInfo(c) {
  if (!c) return '';
  return `<aside class="ex-category-info ${c.id}"><h3>${esc(c.title)}</h3><p>${esc(c.audience)}</p>
    <details><summary>Industries and how we can help</summary><p>${esc(c.industries[0].toUpperCase()+c.industries.slice(1))}</p><p>${esc(c.help[0].toUpperCase()+c.help.slice(1))}</p></details>
    ${c.id==='strategic-partnerships'?`<p class="small">${partnershipNote}</p>`:''}</aside>`;
}
function card(o,filters) {
  const c=getCategory(o.category);
  return `<article class="ex-listing ${c.id}"><div class="ex-listing-head"><span>${esc(c.title)}</span><span>${o.id}</span></div>
    <h3>${esc(o.title)}</h3><p class="ex-market">${esc(o.market)}</p>
    <p class="ex-summary">${esc(o.summary)}</p>
    <dl><dt>Industry</dt><dd>${esc(o.industry)}</dd><dt>Seeking</dt><dd>${esc(o.partnerTypes.join(' / '))}</dd></dl>
    <div class="ex-card-foot">${status}${link('View opportunity',url('exchange/'+o.id,filters))}</div></article>`;
}
function bindDirectory(params,standalone) {
  const form=$('#ex-filters');
  let layout=directoryParams(params).view || 'cards';
  function refresh(write=false) {
    const values=new URLSearchParams(new FormData(form));
    if(layout==='list') values.set('view','list');
    const f=directoryParams(values);
    if(write) history.replaceState(null,'',url(standalone?directory:'exchange',f));
    const terms=(f.q||'').toLowerCase().split(/\s+/).filter(Boolean);
    const results=opportunities.filter(o=>{
      const tags=marketTags(o);
      const haystack=[o.id,o.title,o.description,o.summary,o.idealMatch,o.ourRole,o.industry,o.market,o.originMarket,...o.targetMarkets,...tags,...o.partnerTypes,getCategory(o.category).title].join(' ').toLowerCase();
      return (!f.category||o.category===f.category)&&(!f.market||tags.includes(f.market))&&
        (!f.industry||o.industry===f.industry)&&(!f.partner||o.partnerTypes.includes(f.partner))&&terms.every(term=>haystack.includes(term));
    });
    $('#ex-category-info').innerHTML=categoryInfo(getCategory(f.category));
    $('#ex-count').textContent=results.length+' '+(results.length===1?'opportunity':'opportunities');
    $('#ex-results').className='ex-results '+(layout==='list'?'is-list':'');
    $('#ex-results').innerHTML=results.length?results.map(o=>card(o,f)).join(''):
      '<div class="empty"><h3>No matching opportunities.</h3><p>Try a broader search or clear your filters to see all illustrative listings.</p><button type="button" id="ex-clear" class="button outline">Show all opportunities</button></div>';
    if($('#ex-clear')) $('#ex-clear').onclick=reset;
    document.querySelectorAll('[data-layout]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.layout===layout)));
  }
  function reset() {
    for(const el of form.elements) el.value='';
    refresh(true);
    form.elements.q.focus();
  }
  form.onsubmit=e=>{e.preventDefault();refresh(true)};
  form.elements.q.oninput=()=>refresh(true);
  form.onchange=event=>{
    if(event.target.matches('select')) refresh(true);
  };
  $('#ex-reset').onclick=reset;
  document.querySelectorAll('[data-layout]').forEach(b=>b.onclick=()=>{layout=b.dataset.layout;refresh(true)});
  refresh();
}
function detail(o,params) {
  const c=getCategory(o.category);
  const filters=directoryParams(params);
  return `<section class="wrap section ex-detail ${c.id}">${crumbs(o.id)}
    <div class="ex-detail-layout"><div>${eyebrow(esc(c.title))}<h1>${esc(o.title)}</h1>
    <p class="ex-detail-meta">${o.id} &nbsp; · &nbsp; ${status}</p><p class="lede">${esc(o.description)}</p>
    <h2>Ideal match</h2><p>${esc(o.idealMatch)}</p><h2>Africa in Austin’s potential role</h2><p>${esc(o.ourRole)}</p>
    <p class="ex-disclosure">Actual product availability, supplier qualifications, and commercial terms require independent confirmation.</p>
    ${c.id==='strategic-partnerships'?`<p class="ex-disclosure">${partnershipNote}</p>`:''}</div>
    <aside>${icon(c.id)}<dl><dt>Market or direction</dt><dd>${esc(o.market)}</dd><dt>Industry</dt><dd>${esc(o.industry)}</dd>
    <dt>Partner sought</dt><dd>${esc(o.partnerTypes.join(' / '))}</dd></dl>
    ${btn('Express interest',url('exchange/interest',{...filters,id:o.id}))}${link('Back to opportunities',url(directory,filters))}</aside></div></section>`;
}

export function exchangeTitle(slug,params) {
  if(slug==='interest') return 'Express interest'+(getListing(params.get('id'))?' · '+params.get('id'):'');
  if(slug==='submit') return 'Submit an opportunity';
  if(slug==='browse') return 'Opportunity directory';
  return getListing(slug)?.title || 'Business Exchange';
}

export function exchange(slug,params) {
  if(!slug) return hero()+`<section class="wrap section"><div class="sectionhead"><div><h2>Explore by business need.</h2><p>Africa in Austin brings together opportunities in international trade, technology, manufacturing, distribution, and business development.</p></div></div>
    <div class="ex-categories">${categoryCards()}</div></section>`+browser(params,false)+howItWorks();
  if(slug==='browse') return browser(params,true)+howItWorks();
  if(slug==='submit') return exchangeForm(null,params,crumbs);
  if(slug==='interest'&&getListing(params.get('id'))) return exchangeForm(getListing(params.get('id')),params,crumbs);
  const listing=getListing(slug);
  return listing?detail(listing,params):`<section class="wrap section"><h1>Opportunity not found.</h1><p class="lede">Browse the directory to choose an illustrative listing.</p>${btn('Browse opportunities',url(directory))}</section>`;
}
export function bindExchange(slug,params) {
  if(!slug||slug==='browse') bindDirectory(params,slug==='browse');
  if($('#ex-form')) bindExchangeForm();
}
