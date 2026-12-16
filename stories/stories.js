import {eyebrow,link} from '../ui.js';

const title = 'Anansi and the Pot of Wisdom';
const poster = 'stories/anansi.jpg';
const movie = 'stories/anansi.mp4';
const play = '<svg aria-hidden="true" viewBox="0 0 32 32"><path fill="currentColor" d="M9.5 4.8a1 1 0 0 1 1.5-.87l18 11.2a1 1 0 0 1 0 1.74l-18 11.2a1 1 0 0 1-1.5-.87Z"/></svg>';
const sparkle = '<svg aria-hidden="true" viewBox="0 0 40 40"><path fill="currentColor" d="M20 0C22 15 25 18 40 20C25 22 22 25 20 40C18 25 15 22 0 20C15 18 18 15 20 0Z"/></svg>';

export function storyFeature(){
  return `<section class="tale-feature wrap">
    <a class="tale-poster" aria-label="Watch ${title}" href="#/stories">
      <img src="${poster}" loading="lazy" width="960" height="540" alt="Anansi smiles at a painted clay pot in a forest clearing.">
      <span>${play}</span>
    </a>
    <div>${eyebrow('Stories · Ghana')}
      <h2>${title}</h2>
      <p>Anansi has a pot full of wisdom and a plan to keep it for himself. His child has a question.</p>
      ${link('Watch the film · 2 min 36 sec','#/stories')}
    </div>
  </section>`;
}

export function stories(){
  return `<article class="tale">
    <div class="tale-stage">
      <div class="wrap tale-layout">
        <header>
          <div class="tale-label">${sparkle} Stories <span></span> Ghana</div>
          <h1>Anansi and the <em>Pot of Wisdom</em></h1>
          <p>How do you climb a tree with all the wisdom in the world strapped to your belly?</p>
          <div class="tale-format">Animated short <i></i> 2 min 36 sec</div>
        </header>
        <figure>
          <div class="tale-player">
            <video id="anansi" aria-label="${title}" aria-describedby="tale-note" controls playsinline preload="none" poster="${poster}" width="1920" height="1080">
              <source src="${movie}" type="video/mp4">
              <track default kind="captions" label="English" srclang="en" src="stories/anansi.vtt">
              <a href="${movie}">Open the film</a>
            </video>
            <button type="button" class="tale-start" aria-label="Play ${title}" hidden><span>${play}</span>Play film</button>
          </div>
          <figcaption id="tale-note"><span>English captions · Music and sound effects</span><a href="${movie}">Open video ↗</a></figcaption>
        </figure>
      </div>
    </div>
    <div class="weave" aria-hidden="true"></div>
    <section class="wrap tale-reading">
      <div>
        ${eyebrow('About the tale')}
        <h2>A story told many ways</h2>
        <p>Anansi the spider is a trickster in the Akan storytelling tradition of Ghana. In this retelling, the smallest voice in the forest offers the one idea Anansi can’t find in his pot.</p>
      </div>
      <div class="tale-book">
        <details>
          <summary>Read the story</summary>
          <p>Long ago, when stories filled the world, there lived a clever spider named Anansi. One day Nyame, the sky spirit, placed a clay pot in his care. Inside, it was said, lay all the wisdom in the world.</p>
          <p>Anansi peered over the rim. “What if I kept all this wisdom for myself?”</p>
          <p>He knew a tree taller than all the others. He could hide the pot among its branches. He fastened it to his chest and reached for the bark.</p>
          <p>Bump! The pot got in the way. He stretched his legs and tried again. Bump! One foot slipped, and down he went.</p>
          <p>His child had been watching. “Papa, why not put it on your back? Then you could reach the tree.”</p>
          <p>Anansi loosened the strap, swung the pot around his side and fastened it on his back. This time his feet held fast. Up he went, as easily as could be.</p>
          <p>On a high branch, a thought troubled him. “If all the world’s wisdom is in my pot, how did my child know something I didn’t?”</p>
          <p>In his frustration, the pot slipped from his grasp. It tumbled to the ground and broke. Little sparks of wisdom drifted through the trees, over gardens and rooftops, to everyone who would discover and share them.</p>
          <p>Anansi climbed down and reached out to his child. He had learned something, too. No one knows everything.</p>
          <p><em>Wisdom grows when we share it.</em></p>
        </details>
        <details>
          <summary>Talk about it together</summary>
          <ul><li>What did the child notice from the ground?</li><li>When has someone younger taught you something?</li><li>What’s one thing you could teach someone today?</li></ul>
        </details>
      </div>
    </section>
  </article>`;
}

export function bindStories(){
  const player=document.querySelector('#anansi');
  const start=document.querySelector('.tale-start');
  const showControls=()=>{
    start.hidden=true;
    player.controls=true;
  };
  player.addEventListener('play',showControls);
  player.querySelector('source').addEventListener('error',showControls);
  start.hidden=false;
  player.controls=false;
  start.onclick=async()=>{
    showControls();
    player.focus({preventScroll:true});
    try { await player.play() } catch { /* Native controls remain available for a retry. */ }
  };
}
