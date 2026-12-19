// 8x8 pixel-art sprites, drawn in code (no image files).
// Each sprite is 8 rows of 8 palette letters; '.' is transparent.

const Sprites = (() => {
  const TILE = 8;

  const PALETTE = {
    k: '#0d0d12', // outline / eyes / shades
    // red brick: brick, highlight, mortar
    W: '#c4452f', w: '#e0674c', v: '#e8d8c4',
    // cracks
    c: '#1a0d05',
    // asphalt
    f: '#2b2b35', F: '#3d3d4a',
    // Florida Man: teal cap, sunburn, white tank top, blue shorts
    C: '#21d4c4', S: '#ff9b80', s: '#d9614a', A: '#f4f4f4', U: '#3a7bff',
    // mall cop: navy cap and pants, pale-blue shirt, gold badge, big mustache
    N: '#24305e', H: '#f2c79b', L: '#9ec5ff', e: '#ffe14d', m: '#5a3418',
    // getaway car (neon red) with cyan glass
    X: '#ff3b5c', x: '#a3173a', g: '#7ff6ff',
    // loot
    K: '#8a8a99', Z: '#3fae4a', O: '#ff9f1c', o: '#ffd27a', P: '#ff5fa2', M: '#c8c8d0',
    // chalk outline
    G: '#e8e8e0',
    // spotted "!"
    R: '#ff2a2a',
    // gold cap (unlock)
    Y: '#ffc21a',
  };

  // Night: only the streets change (neon-lit purple brick, inky asphalt), so
  // people, cops and loot keep their daytime colours and pop against it.
  const NIGHT = {
    W: '#3b1f7a', w: '#5a32b8', v: '#9c3a9e',
    f: '#12142e', F: '#262b5c',
  };
  let palette = PALETTE;
  function setNight(on) {
    palette = on ? { ...PALETTE, ...NIGHT } : PALETTE;
  }

  const ART = {
    wall: [
      'wwwvwwwv',
      'WWWvWWWv',
      'vvvvvvvv',
      'wvwwwvww',
      'WvWWWvWW',
      'vvvvvvvv',
      'wwwvwwwv',
      'WWWvWWWv',
    ],
    crack: [
      '........',
      '...c....',
      '....c...',
      '...cc...',
      '..c..c..',
      '.c....c.',
      '..c.....',
      '........',
    ],
    floor: [
      'ffffffff',
      'ffFfffff',
      'ffffffFf',
      'ffffffff',
      'fFffffff',
      'fffffFff',
      'ffffffff',
      'ffffFfff',
    ],
    // the "stairs": a getaway car, seen from above
    stairs: [
      '..eXXe..',
      '.KXXXXK.',
      '.KggggK.',
      '..XXXX..',
      '..XXXX..',
      '.KggggK.',
      '.KXXXXK.',
      '..xXXx..',
    ],
    // Florida Man: backwards cap, shades, tank top, flip-flops
    player: [
      '..CCCC..',
      '.CCCCCCC',
      '..kkkk..',
      '..SssS..',
      '.SAAAAS.',
      'S.AAAA.S',
      '..UUUU..',
      '..s..s..',
    ],
    // chalk outline
    dead: [
      '...GG...',
      '..G..G..',
      '...GG...',
      '.GG..GG.',
      'G.G..G.G',
      '..G..G..',
      '..G..G..',
      '.GG..GG.',
    ],
    // mall cop on a Segway
    goblin: [
      '..NeNN..',
      '.NNNNNN.',
      '..HkHk.M',
      '..mmmmMM',
      '.LLeLLM.',
      '..LLL.M.',
      '.MMMMMM.',
      '.KK..KK.',
    ],
    // Gator Tooth
    fang: [
      '........',
      '.ZZZZZZ.',
      '.AAAAAA.',
      '..AAAA..',
      '..AAAM..',
      '...AA...',
      '...AM...',
      '........',
    ],
    // Pool Noodle
    shield: [
      '.....OOk',
      '....OoOO',
      '...OoOO.',
      '..OoOO..',
      '.OoOO...',
      'OoOO....',
      'OOO.....',
      '........',
    ],
    // Lawn Flamingo
    pick: [
      '....PP..',
      '...kP...',
      '....P...',
      '...P....',
      '..PPPP..',
      '.PPPPP..',
      '...k....',
      '...k....',
    ],
    // Clip-on Mustache
    ear: [
      '........',
      '........',
      'm......m',
      'mm.MM.mm',
      '.mmmmmm.',
      '..mm.mm.',
      '........',
      '........',
    ],
    // Cash bag
    bag: [
      '..o..o..',
      '...oo...',
      '...mm...',
      '..oooo..',
      '.ooZZoo.',
      'ooZZoooo',
      'oooZZooo',
      '.oooooo.',
    ],
    // Drawn over a mall cop's head: stunned (yellow) or just un-stunned (grey).
    stars: [
      '.e....e.',
      'eee..eee',
      '.e....e.',
      '........',
      '........',
      '........',
      '........',
      '........',
    ],
    alert: [
      '...RR...',
      '...RR...',
      '...RR...',
      '........',
      '...RR...',
      '........',
      '........',
      '........',
    ],
    starsDim: [
      '.M....M.',
      'M.M..M.M',
      '.M....M.',
      '........',
      '........',
      '........',
      '........',
      '........',
    ],
  };

  // Florida Man with the gold cap: the same art, cap recoloured.
  ART.playerGold = ART.player.map((row) => row.replaceAll('C', 'Y'));

  // Draw one sprite with its top-left at pixel (px, py). `flash` draws it all white.
  // `scale` makes each art pixel a scale×scale block (used by the result card).
  function drawAt(ctx, name, px, py, flash = false, scale = 1) {
    const rows = ART[name];
    for (let y = 0; y < TILE; y++) {
      for (let x = 0; x < TILE; x++) {
        const c = rows[y][x];
        if (c === '.') continue;
        ctx.fillStyle = flash ? '#ffffff' : palette[c];
        ctx.fillRect(px + x * scale, py + y * scale, scale, scale);
      }
    }
  }

  // Draw one sprite with its top-left at tile (tx, ty).
  function draw(ctx, name, tx, ty) {
    drawAt(ctx, name, tx * TILE, ty * TILE);
  }

  // A data: URL of one sprite, for <img> icons (cached).
  const urls = {};
  function url(name) {
    if (!urls[name]) {
      const c = document.createElement('canvas');
      c.width = TILE;
      c.height = TILE;
      draw(c.getContext('2d'), name, 0, 0);
      urls[name] = c.toDataURL();
    }
    return urls[name];
  }

  return { TILE, draw, drawAt, url, setNight };
})();
