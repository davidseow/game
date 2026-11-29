// 8x8 pixel-art sprites, drawn in code (no image files).
// Each sprite is 8 rows of 8 palette letters; '.' is transparent.

const Sprites = (() => {
  const TILE = 8;

  const PALETTE = {
    k: '#0d0d12', // outline / eyes
    // stone walls
    W: '#8d98ad', w: '#5f6a80', v: '#363c4c',
    // cracks
    c: '#c8894a',
    // floor
    f: '#262a35', F: '#3a4050',
    // hero (gold)
    Y: '#fff0a8', y: '#ffd34d', o: '#b07d12',
    // goblin (red)
    R: '#ff9a8f', r: '#ff5a4d', d: '#a3291f', e: '#ffe14d',
    // stairs (blue)
    B: '#b8e4ff', b: '#6cc4ff', n: '#2c5f86',
    // relics (purple)
    P: '#f0c8ff', p: '#d78cff', q: '#7c3fa6',
    // bones
    G: '#d8d8d0', g: '#8c8c86',
  };

  const ART = {
    wall: [
      'WWWvWWWW',
      'wwwvwwww',
      'wwwvwwww',
      'vvvvvvvv',
      'WWWWWWWv',
      'wwwwwwwv',
      'wwwwwwwv',
      'vvvvvvvv',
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
    stairs: [
      'BBBBBBBB',
      'bbbbbbbb',
      'nnBBBBBB',
      'nnbbbbbb',
      'nnnnBBBB',
      'nnnnbbbb',
      'nnnnnnBB',
      'nnnnnnbb',
    ],
    player: [
      '..oyyo..',
      '.oyYYyo.',
      '.ykyyky.',
      '..yyyy..',
      '.oyyyyo.',
      'oyoyyoyo',
      '..yooy..',
      '..o..o..',
    ],
    dead: [
      '........',
      '...GG...',
      '..GkkG..',
      '..GGGG..',
      '...gg...',
      '........',
      '.G.GG.G.',
      'G..gg..G',
    ],
    goblin: [
      '........',
      'r.rrrr.r',
      'rrerrerr',
      '.rrrrrr.',
      '..rkkr..',
      '.drRRrd.',
      '..rddr..',
      '..d..d..',
    ],
    fang: [
      '.qPPq...',
      '.Pppp...',
      '.Ppppq..',
      '..pppq..',
      '...ppq..',
      '...ppq..',
      '....pq..',
      '.....q..',
    ],
    shield: [
      '.qqqqqq.',
      'qPPPpppq',
      'qPPPpppq',
      'qpppPPPq',
      'qpppPPPq',
      '.qpppPq.',
      '..qppq..',
      '...qq...',
    ],
    pick: [
      '..PPPP..',
      '.P..q.P.',
      'P...q..P',
      '....q...',
      '....q...',
      '....q...',
      '....q...',
      '....q...',
    ],
    ear: [
      '..ppp...',
      '.pPPPp..',
      'pPqqqPp.',
      'pPq..Pp.',
      'pPqq.Pp.',
      '.pPPPp..',
      '..ppPp..',
      '...pp...',
    ],
    // Drawn over a goblin's head: stunned (yellow) or just un-stunned (grey).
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
    starsDim: [
      '.g....g.',
      'g.g..g.g',
      '.g....g.',
      '........',
      '........',
      '........',
      '........',
      '........',
    ],
  };

  // Draw one sprite with its top-left at pixel (px, py). `flash` draws it all white.
  // `scale` makes each art pixel a scale×scale block (used by the result card).
  function drawAt(ctx, name, px, py, flash = false, scale = 1) {
    const rows = ART[name];
    for (let y = 0; y < TILE; y++) {
      for (let x = 0; x < TILE; x++) {
        const c = rows[y][x];
        if (c === '.') continue;
        ctx.fillStyle = flash ? '#ffffff' : PALETTE[c];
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

  return { TILE, draw, drawAt, url };
})();
