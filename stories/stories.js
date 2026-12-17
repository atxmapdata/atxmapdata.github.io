import {eyebrow,link} from '../ui.js';

const play = '<svg aria-hidden="true" viewBox="0 0 32 32"><path fill="currentColor" d="M9.5 4.8a1 1 0 0 1 1.5-.87l18 11.2a1 1 0 0 1 0 1.74l-18 11.2a1 1 0 0 1-1.5-.87Z"/></svg>';
const sparkle = '<svg aria-hidden="true" viewBox="0 0 40 40"><path fill="currentColor" d="M20 0C22 15 25 18 40 20C25 22 22 25 20 40C18 25 15 22 0 20C15 18 18 15 20 0Z"/></svg>';

const anansi = {
  id: 'anansi',
  title: 'Anansi and the Pot of Wisdom',
  heading: 'Anansi and the <em>Pot of Wisdom</em>',
  poster: 'stories/anansi.jpg',
  movie: 'stories/anansi.mp4',
  region: 'Ghana',
  duration: '2 min 36 sec',
  question: 'How do you climb a tree with all the wisdom in the world strapped to your belly?',
  about: 'A story told many ways',
  context: 'Anansi the spider is a trickster in the Akan storytelling tradition of Ghana. In this retelling, the smallest voice in the forest offers the one idea Anansi can’t find in his pot.',
  story: `
          <p>Long ago, when stories filled the world, there lived a clever spider named Anansi. One day Nyame, the sky spirit, placed a clay pot in his care. Inside, it was said, lay all the wisdom in the world.</p>
          <p>Anansi peered over the rim. “What if I kept all this wisdom for myself?”</p>
          <p>He knew a tree taller than all the others. He could hide the pot among its branches. He fastened it to his chest and reached for the bark.</p>
          <p>Bump! The pot got in the way. He stretched his legs and tried again. Bump! One foot slipped, and down he went.</p>
          <p>His child had been watching. “Papa, why not put it on your back? Then you could reach the tree.”</p>
          <p>Anansi loosened the strap, swung the pot around his side and fastened it on his back. This time his feet held fast. Up he went, as easily as could be.</p>
          <p>On a high branch, a thought troubled him. “If all the world’s wisdom is in my pot, how did my child know something I didn’t?”</p>
          <p>In his frustration, the pot slipped from his grasp. It tumbled to the ground and broke. Little sparks of wisdom drifted through the trees, over gardens and rooftops, to everyone who would discover and share them.</p>
          <p>Anansi climbed down and reached out to his child. He had learned something, too. No one knows everything.</p>
          <p><em>Wisdom grows when we share it.</em></p>`,
  questions: `
          <ul><li>What did the child notice from the ground?</li><li>When has someone younger taught you something?</li><li>What’s one thing you could teach someone today?</li></ul>`
};

const lion = {
  id: 'lion',
  title: 'The Lion in the Well',
  heading: 'The Lion <em>in the Well</em>',
  poster: 'stories/lion.jpg?v=lion2',
  movie: 'stories/lion.mp4?v=lion2',
  region: 'Southern Africa',
  duration: '3 min',
  question: 'Why would Hare stop for a nap on the day he’s supposed to meet a hungry lion?',
  about: 'A trick up Hare’s sleeve',
  context: 'This animated short is an original retelling inspired by the Sotho tale <em>Hare and the King of the Beasts</em>. Listen for the bird that sings before Lion’s first roar. When will you hear it again?',
  soundCaptions: 'stories/lion_cc.vtt',
  story: `
          <p>At first light, the grass was full of ears. Every one was listening. When Lion roared, the path emptied.</p>
          <p>He hunted so often that the animals could hardly stop to eat. At last, they made him a bargain.</p>
          <p>“One of us will come to you each day. Let the others go in peace.” Lion agreed. And Lion waited.</p>
          <p>One morning, it was Hare’s turn. Hare had a long way to go. So the first thing he did was take a nap.</p>
          <p>By the time he woke, the sun was high. Lion was in no mood to wait.</p>
          <p>“What kept you?” Lion growled.</p>
          <p>“Another lion,” said Hare. “He wanted to know where I was going. When I said, ‘To the king,’ he laughed.”</p>
          <p>“Show me this lion.”</p>
          <p>“Gladly,” said Hare.</p>
          <p>Hare took the long way round, to give Lion time to get good and angry. Past the thorn trees stood an old well.</p>
          <p>“He’s down there,” Hare whispered.</p>
          <p>Lion leaned over the stones. A face looked up at him. When he bared his teeth, so did the king below.</p>
          <p>Lion roared into the well. From deep below, the roar came back.</p>
          <p>One king was one too many. Lion sprang at the other king. Splash! Water flew over the stones.</p>
          <p>Hare listened for another roar. Only a bird answered.</p>
          <p>From that day on, the path belonged to everyone.</p>
          <p><em>Pride had made an enemy of his own reflection.</em></p>`,
  questions: `
          <ul><li>When did you first know who the other lion was?</li><li>Why do you think Hare chose to make Lion wait?</li></ul>`
};

export function storyFeature(){
  const {title,poster}=anansi;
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

function tale({id,title,heading,poster,movie,region,duration,question,about,context,story,questions,soundCaptions}){
  return `<article class="tale" aria-labelledby="${id}-title">
    <div class="tale-stage">
      <div class="wrap tale-layout">
        <header>
          <div class="tale-label">${sparkle} Stories <span></span> ${region}</div>
          <h2 id="${id}-title">${heading}</h2>
          <p>${question}</p>
          <div class="tale-format">Animated short <i></i> ${duration}</div>
        </header>
        <figure>
          <div class="tale-player">
            <video id="${id}" aria-label="${title}" aria-describedby="${id}-note" controls playsinline preload="none" poster="${poster}" width="1920" height="1080">
              <source src="${movie}" type="video/mp4">
              <track default kind="captions" label="English" srclang="en" src="stories/${id}.vtt">
              ${soundCaptions ? `<track kind="captions" label="English with sound cues" srclang="en" src="${soundCaptions}">` : ''}
              <a href="${movie}">Open the film</a>
            </video>
            <button type="button" class="tale-start" aria-label="Play ${title}" hidden><span>${play}</span>Play film</button>
          </div>
          <figcaption id="${id}-note"><span>English captions · Music and sound effects</span><a href="${movie}">Open video ↗</a></figcaption>
        </figure>
      </div>
    </div>
    <div class="weave" aria-hidden="true"></div>
    <section class="wrap tale-reading">
      <div>
        ${eyebrow('About the tale')}
        <h3>${about}</h3>
        <p>${context}</p>
      </div>
      <div class="tale-book">
        <details>
          <summary>Read the story</summary>
${story}
        </details>
        <details>
          <summary>Talk about it together</summary>
${questions}
        </details>
      </div>
    </section>
  </article>`;
}

export function stories(){
  return '<h1 class="tale-page-title">Stories</h1>' + [anansi,lion].map(tale).join('');
}

export function bindStories(){
  const players = document.querySelectorAll('.tale-player video');
  for(const player of players){
    const start = player.parentElement.querySelector('.tale-start');
    const showControls = ()=>{
      start.hidden=true;
      player.controls=true;
    };
    player.addEventListener('play',()=>{
      showControls();
      for(const other of players) if(other!==player) other.pause();
    });
    player.querySelector('source').addEventListener('error',showControls);
    start.hidden=false;
    player.controls=false;
    start.onclick=async()=>{
      showControls();
      player.focus({preventScroll:true});
      try { await player.play() } catch { /* Native controls remain available for a retry. */ }
    };
  }
}
