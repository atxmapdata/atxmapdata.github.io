import { categories } from './catalog.js';
import { $, esc, url, link, copyText, download } from '../ui.js';

const unchanged = 'Demo only. Nothing has been sent, published, or submitted for review.';

function field(label, type='text', options={}) {
  const { required=false, wide=false, value='', readonly=false }=options;
  const attributes=`name="${esc(label)}"${required?' required':''}${readonly?' readonly':''}`;
  let input;
  if(type==='textarea') input=`<textarea ${attributes} rows="4" maxlength="5000"></textarea>`;
  else if(type==='category') input=`<select ${attributes}><option value="">Choose a category</option>${categories.map(c=>`<option${c.id===value?' selected':''}>${esc(c.title)}</option>`).join('')}</select>`;
  else input=`<input type="${type}" ${attributes} value="${esc(value)}" maxlength="${type==='url'?1000:300}">`;
  return `<label class="${wide?'full':''}">${esc(label)}${required?' <span aria-hidden="true">*</span>':''}${input}</label>`;
}

export function exchangeForm(listing,params,crumbs) {
  const required={required:true}, large={required:true,wide:true};
  const title=listing?'Express interest.':'Tell us what your business is looking for.';
  const description=listing?'Describe how your company could contribute to this opportunity.':
    'Whether you are seeking a distributor, a supplier, a technology provider, or a strategic business partner, describe your opportunity so Africa in Austin can assess where a commercial relationship might be developed.';
  const identification=listing?
    field('Opportunity ID','text',{value:listing.id,readonly:true})+
    field('Opportunity title','text',{value:listing.title,readonly:true}):
    field('Opportunity category','category',{...required,value:params.get('category')})+field('Opportunity title','text',required);
  const contact=field('Company / organization','text',required)+field('Name','text',required)+field('Business email','email',required)+field('Website (optional)','url');
  const specifics=listing?
    field('Country / city','text',required)+field('Role or relevant business capabilities','textarea',large)+field('What would you like to discuss?','textarea',large):
    field('Origin country')+field('City / region')+field('Target market')+field('Industry')+
    field('Description and business objective','textarea',large)+field('Type of partner sought','text',{wide:true})+
    field('Approximate quantity, project scope, or timeline (optional)','textarea',{wide:true})+
    '<label class="ex-consent full"><input type="checkbox" name="Demo consent" required value="Acknowledged"> <span>I consent to review for commercial introductions if I choose to submit in the future. I understand this demo only prepares a local preview. *</span></label>';
  const backParams=Object.fromEntries(params);
  delete backParams.id;
  const back=listing?url('exchange/'+listing.id,backParams):'#/exchange';
  return `<section class="wrap section ex-formpage">${crumbs(listing?'Express interest':'Submit an opportunity')}
    <div class="ex-form-layout"><header><h1>${title}</h1><p class="lede">${description}</p>
    <p class="ex-disclosure">Use business information suitable for sharing. Leave out payment details, confidential documents, and investment terms.</p>${link(listing?'Back to opportunity':'Back to the Exchange',back)}</header>
    <section class="formpanel"><h2>${listing?'Opportunity inquiry':'Proposed listing'}</h2>
    <p class="ex-form-note">Preview only. Required fields are marked *.</p>
    <form id="ex-form" data-kind="${listing?'inquiry':'opportunity'}"><div class="formgrid">${identification+contact+specifics}</div>
    <button class="button primary" type="submit">${listing?'Preview inquiry':'Preview opportunity'}</button></form>
    <section id="ex-preview" tabindex="-1" hidden><h3>${listing?'Inquiry preview':'Proposed listing preview'}</h3>
    <p>${unchanged}</p><dl></dl><div class="actions"><button type="button" id="ex-copy" class="button primary">Copy preview</button>
    <button type="button" id="ex-download" class="button outline">Download text</button><button type="button" class="textlink" id="ex-edit">Edit preview</button></div></section>
    </section></div></section>`;
}

export function bindExchangeForm() {
  const form=$('#ex-form'), panel=$('#ex-preview'), list=panel.querySelector('dl');
  let summary='';
  form.onsubmit=event=>{
    event.preventDefault();
    for(const input of form.querySelectorAll('[required]:not([type="checkbox"])')) {
      if(!input.value.trim()) {
        input.setCustomValidity('Please enter a value.');
        input.reportValidity();
        input.setCustomValidity('');
        return;
      }
    }
    const entries=[...new FormData(form)].map(([label,value])=>[label,value.trim()]).filter(([,value])=>value);
    list.replaceChildren();
    for(const [label,value] of entries) {
      const term=document.createElement('dt'), definition=document.createElement('dd');
      term.textContent=label;
      definition.textContent=value;
      list.append(term,definition);
    }
    summary=['Africa in Austin — Business Exchange',panel.querySelector('h3').textContent,'',
      ...entries.map(([k,v])=>k+': '+v),'',unchanged].join('\n');
    form.hidden=true;
    panel.hidden=false;
    panel.focus();
  };
  $('#ex-edit').onclick=()=>{
    panel.hidden=true;
    form.hidden=false;
    (form.querySelector('[required]:not([readonly])')||form.elements[0]).focus();
  };
  $('#ex-copy').onclick=()=>copyText(summary);
  $('#ex-download').onclick=()=>download('africa-in-austin-'+form.dataset.kind+'.txt',summary);
}
