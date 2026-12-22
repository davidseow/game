// The Pun Is Mightier: screens and saved progress.
import { puppet } from './puppets.js';
import { scene, crowd } from './scenes.js';
const app = document.getElementById('app');

function title() {
  app.innerHTML = `<section class="stage">${scene('harbour')}
    <div class="title"><h1>The <s>Pen</s> Pun Is Mightier</h1><p>A duelling game for people who think they're funny</p></div>
    <div class="actor you idle"><div class="flip"><div class="act">${puppet('paige')}</div></div></div>
    <div class="actor foe idle"><div class="flip"><div class="act">${puppet('obvious')}</div></div></div>${crowd()}</section>
    <section class="panel"><button class="main" id="go">Pick a quarrel</button></section>`;
}
title();
