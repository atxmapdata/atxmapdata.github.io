import {esc, notice, url} from '../ui.js';

// Keep discrete choices in browser history, coalescing edits to a single search.
export function saveView(root, path, params, replace = false) {
  const hash = url(path, params);
  if (hash === location.hash) return;
  if (replace) history.replaceState(null, '', hash);
  else history.pushState(null, '', hash);
  root.dispatchEvent(new Event('charitychange', {bubbles:true}));
}

export function publicUrl(href) {
  try {
    const address = new URL(href);
    return ['https:', 'http:'].includes(address.protocol) ? address.href : '';
  } catch {
    return '';
  }
}

export function external(href, label) {
  const address = publicUrl(href);
  return address ? `<a class="ch-external" href="${esc(address)}" target="_blank" rel="noopener noreferrer">${esc(label)} <span aria-hidden="true">↗</span></a>` : '';
}

export async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    notice('Copied to clipboard');
  } catch {
    const popup = document.createElement('dialog');
    popup.className = 'ch-copy';
    popup.setAttribute('aria-label','Copy text manually');
    popup.innerHTML = `<form method="dialog"><label>Copy the selected text
      <textarea readonly rows="7"></textarea></label>
      <button class="button primary">Close</button></form>`;
    const field = popup.querySelector('textarea');
    field.value = text;
    document.body.append(popup);
    popup.onclose = () => popup.remove();
    popup.showModal();
    field.select();
  }
}

export const compare = new Intl.Collator('en', {sensitivity:'base',numeric:true}).compare;
export const choices = (rows, key) => [...new Set(rows.map(row=>row[key]).filter(Boolean))].sort(compare);
export const options = (values, prompt, current='') =>
  '<option value="">'+esc(prompt)+'</option>'+values.map(value =>
    `<option value="${esc(value)}"${value===current?' selected':''}>${esc(value==='Unspecified'?'Area unspecified':value)}</option>`).join('');
export const scope = row => !row.area || row.area==='Unspecified'?'Area unspecified':row.area;

// Shared by the decorative header and the interactive map. Allow a failed request to be retried.
let geometry;
export function countryPaths() {
  return geometry ??= fetch(new URL('./countries.json', import.meta.url)).then(response=>{
    if (!response.ok) throw Error('Map unavailable');
    return response.json();
  }).catch(error=>{geometry=undefined; throw error});
}
