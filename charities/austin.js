import {esc, url, notice} from '../ui.js';
import {external, copy, compare, scope, publicUrl} from './common.js';

export function mountAustin(root, data, params) {
  const entries = [...data.entries].sort((a,b)=>compare(a.org,b.org)||compare(a.country,b.country));
  const connections = data.austin_connections.map(connection=>{
    const key = ['country','region'].find(k=>entries.some(e=>e[k]===connection.area));
    const href = key && url('charities',{[key]:connection.area});
    return `<article>
      <div class="eyebrow"><i></i>${esc(connection.area)}</div>
      <h2>${esc(connection.organization)}</h2><p>${esc(connection.note)}</p>
      <div class="ch-links">${external(connection.source,'Source')}
      ${href?`<a href="${esc(href)}">Browse ${esc(connection.area)} →</a>`:''}</div>
      </article>`;
  });
  root.innerHTML=`<p class="ch-caution">These are leads for introductions. Funding, participation and endorsement are unconfirmed.</p>
    <div class="ch-austin">
      <div class="ch-contacts">${connections.join('')}</div>
      <aside class="ch-draft">
        <h2>Prepare an introduction</h2>
        <p>Choose an organization to draft a message. You can edit and copy it here. Nothing is sent or saved.</p>
        <label for="ch-to">Directory listing</label>
        <select id="ch-to"><option value="">Select an organization</option>
        ${entries.map(e=>`<option value="${esc(e.id)}">${esc(e.org)} · ${esc(e.country)}</option>`).join('')}</select>
        <div class="ch-message" hidden>
          <label for="ch-text">Your message</label>
          <textarea id="ch-text" autocomplete="off" rows="10"></textarea>
          <div class="ch-links"><button type="button" class="button primary">Copy message</button>
          <a href="#/charities">View listing →</a></div>
        </div>
      </aside>
    </div>`;
  const chooser = root.querySelector('select');
  const message = root.querySelector('textarea');
  const preview = root.querySelector('.ch-message');
  const drafts = new Map();
  function change() {
    const entry = entries.find(e=>e.id===chooser.value);
    preview.hidden=!entry;
    if (!entry) { message.value=''; return }
    const area = !entry.area || ['National','Unspecified'].includes(entry.area)?entry.country:scope(entry)+', '+entry.country;
    const sourceUrl = publicUrl(entry.source);
    const source = sourceUrl ? '\n\nSource: '+sourceUrl : '';
    message.value = drafts.get(entry.id) ??
      `Hello ${entry.org},\n\nI’m interested in your work in ${area}. I saw your work described in the Africa in Austin directory as “${entry.service}.”\n\nIs this work still active? Which other organizations are involved, what support is already committed, and what remains unfunded? Would an introduction to a potential supporter in Austin be helpful?${source}`;
    preview.querySelector('a').href=url('charities',{id:entry.id});
  }
  chooser.onchange=()=>{
    change();
    history.replaceState(null,'',url('charities/austin',chooser.value?{id:chooser.value}:{}));
  };
  message.oninput=()=>drafts.set(chooser.value,message.value);
  preview.querySelector('button').onclick=()=>message.value.trim()?copy(message.value):notice('Write a message to copy.');
  chooser.value=params.get('id')||'';
  if (!chooser.value) chooser.value='';
  change();
  if (chooser.value && matchMedia('(max-width: 800px)').matches) root.querySelector('.ch-draft').scrollIntoView();
}
