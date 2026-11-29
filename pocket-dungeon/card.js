// Daily result card: a 1080x1080 pixel-art image to share, plus copy-to-clipboard.

const Card = (() => {
  const SIZE = 1080;
  const GAME_LINK = 'https://davidseow.github.io/game/pocket-dungeon/';
  const SHOWN_LINK = GAME_LINK.replace('https://', '');
  const FONT = 'ui-monospace, Menlo, Consolas, monospace';
  const COLORS = { bg: '#111111', panel: '#1b1d24', gold: '#ffd34d', text: '#f2f2f2', dim: '#9aa0ad', ink: '#111111' };

  // Puns that praise the run.
  const PUNS = [
    'Born to dungeon, forced to work.',
    'Down bad? No. Down GOOD.',
    'My therapist said go deeper. So I did.',
    'Stairway to... wait, wrong way. Perfect.',
    'I put the fun in funeral.',
    'Gob-lin, gob-lout.',
    'Hit rock bottom. Kept going.',
    "Mondays can't reach me down here.",
    "I'm not lost. I'm exploring aggressively.",
    'Swiped right on danger. It matched.',
    'Goblins fear me. Mostly. Sometimes.',
    'Floor plan? Never heard of her.',
    'I came, I saw, I got goblined.',
    'Took the stairs. Skipped leg day forever.',
    "I'm on a whole other level. Several, actually.",
    'Dungeon crawling is my cardio.',
    'Not all heroes wear capes. Mine is a pixel.',
    "I didn't choose the dungeon life. It tripped me.",
    'Eight by eight and feeling great.',
    'Fang-tastic run, if I say so myself.',
    'Shield-ed from reality for one more run.',
    'Pick a fight? I picked a wall.',
    'Lost an ear. Found my calling.',
    'Small dungeon, big ego.',
    'Every step was a mis-step. Iconic.',
    'Rest in pixels.',
    'Low HP, high spirits.',
    "One more floor, they said. It'll be fine, they said.",
    "I'm basically a goblin influencer now.",
    'Plot twist: the stairs were the friends we made.',
  ];

  // Punny challenges to friends. {n} is the floor reached.
  const DARES = [
    'Floor {n}. Floor me. I dare you.',
    "Floor {n}. The goblins asked about you. They're hungry.",
    'Floor {n}. Lower your expectations, then go lower than me.',
    'Floor {n}. Stop scrolling, start swiping.',
    'Floor {n}. Swipe right on danger. I did.',
    "Floor {n}. It's only a few steps... of doom.",
    'Floor {n}. Scared of a little stair-y dungeon?',
    'Floor {n}. Beat it or I tell the goblins where you live.',
    'Floor {n}. Same map, same goblins, no excuses.',
    "Floor {n}. Think you're deeper than me? Prove it.",
    'Floor {n}. Your move, surface dweller.',
    "Floor {n}. Bring snacks. The goblins don't share.",
    'Floor {n}. Go on, take the plunge.',
    'Floor {n}. Step on it. Literally. The stairs.',
    "Floor {n}. Beat me and I'll eat my Goblin Ear.",
    "Floor {n}. You can't handle the depth.",
    'Floor {n}. Come down here and say that.',
    'Floor {n}. Ready to get floored?',
    'Floor {n}. Dig deep. Then dig deeper.',
    'Floor {n}. One try, no take-backs. Gulp.',
    "Floor {n}. Top that, and I'll stair in awe.",
    'Floor {n}. Goblins hate this one trick: you trying.',
    "Floor {n}. Prove you're not all bark and no bite.",
    'Floor {n}. Your turn to go down in history.',
    'Floor {n}. The bar is set. Underground.',
    'Floor {n}. Climb down from your high horse.',
    'Floor {n}. Grab your pick and get digging.',
    'Floor {n}. Winner buys the next round of potions.',
    "Floor {n}. Don't leave me hanging down here.",
    'Floor {n}. Bring a friend. Then beat them too.',
  ];

  // Same pun and dare for everyone on the same day.
  function pickLine(list, seed) {
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
    return list[(h >>> 0) % list.length];
  }

  function lines(r) {
    return {
      pun: pickLine(PUNS, `${r.date}:pun`),
      dare: pickLine(DARES, `${r.date}:dare`).replace('{n}', r.floor),
    };
  }

  // Split text into lines that fit `width` at the current font.
  function wrap(ctx, text, width) {
    const out = [];
    let line = '';
    for (const word of text.split(' ')) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > width && line) {
        out.push(line);
        line = word;
      } else {
        line = test;
      }
    }
    out.push(line);
    return out;
  }

  // r: { date, label, floor, kills, turns, relics, map: [8 strings], goblins: [[x,y]], at: [x,y] }
  function draw(r) {
    const c = document.createElement('canvas');
    c.width = SIZE;
    c.height = SIZE;
    const ctx = c.getContext('2d');
    ctx.fillStyle = COLORS.bg;
    ctx.fillRect(0, 0, SIZE, SIZE);

    // Brick frame: wall sprites at 5x (40px tiles) around the edge.
    for (let i = 0; i < SIZE / 40; i++) {
      for (const [x, y] of [[i * 40, 0], [i * 40, SIZE - 40], [0, i * 40], [SIZE - 40, i * 40]]) {
        Sprites.drawAt(ctx, 'wall', x, y, false, 5);
      }
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = COLORS.gold;
    ctx.font = `bold 76px ${FONT}`;
    ctx.fillText('POCKET DUNGEON', SIZE / 2, 150);
    ctx.fillStyle = COLORS.dim;
    ctx.font = `bold 36px ${FONT}`;
    ctx.fillText(['DAILY', r.label, r.rule].filter(Boolean).join(' · ').toUpperCase(), SIZE / 2, 205);

    // Mini map of the floor where the run ended, at 7x (448px).
    const MAP_X = 96;
    const MAP_Y = 250;
    const S = 7;
    const T = 8 * S;
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const ch = r.map[y][x];
        if (ch === '#') {
          Sprites.drawAt(ctx, 'wall', MAP_X + x * T, MAP_Y + y * T, false, S);
          continue;
        }
        Sprites.drawAt(ctx, 'floor', MAP_X + x * T, MAP_Y + y * T, false, S);
        if (ch === '>') Sprites.drawAt(ctx, 'stairs', MAP_X + x * T, MAP_Y + y * T, false, S);
      }
    }
    for (const [x, y] of r.goblins) Sprites.drawAt(ctx, 'goblin', MAP_X + x * T, MAP_Y + y * T, false, S);
    Sprites.drawAt(ctx, 'dead', MAP_X + r.at[0] * T, MAP_Y + r.at[1] * T, false, S);

    // Stats column with sprite icons at 8x (64px).
    const COL_X = 600;
    ctx.textAlign = 'left';
    const stat = (icon, big, small, y) => {
      Sprites.drawAt(ctx, icon, COL_X, y, false, 8);
      ctx.fillStyle = COLORS.text;
      ctx.font = `bold 60px ${FONT}`;
      ctx.fillText(big, COL_X + 88, y + 44);
      ctx.fillStyle = COLORS.dim;
      ctx.font = `bold 26px ${FONT}`;
      ctx.fillText(small, COL_X + 90, y + 80);
    };
    stat('stairs', String(r.floor), 'FLOOR', 260);
    stat('goblin', String(r.kills), r.kills === 1 ? 'KILL' : 'KILLS', 380);
    stat('player', String(r.turns), 'TURNS', 500);
    const held = (r.relics || []).filter(Boolean);
    if (held.length) {
      held.forEach((id, i) => Sprites.drawAt(ctx, id, COL_X + i * 88, 625, false, 8));
    } else {
      ctx.fillStyle = COLORS.dim;
      ctx.font = `bold 28px ${FONT}`;
      ctx.fillText('NO RELICS', COL_X, 665);
    }

    // Laid out from the bottom up: link, gold challenge banner above it, and the
    // pun centred in the space between the map and the banner.
    const { pun, dare } = lines(r);
    ctx.textAlign = 'center';
    ctx.font = `bold 34px ${FONT}`;
    const dareLines = wrap(ctx, dare, 840);
    const bannerH = 36 + dareLines.length * 42;
    const bannerTop = SIZE - 100 - bannerH;
    ctx.fillStyle = COLORS.gold;
    ctx.fillRect(80, bannerTop, SIZE - 160, bannerH);
    ctx.fillStyle = COLORS.ink;
    dareLines.forEach((l, i) => ctx.fillText(l, SIZE / 2, bannerTop + 48 + i * 42));

    ctx.fillStyle = COLORS.text;
    ctx.font = `italic bold 40px ${FONT}`;
    const punLines = wrap(ctx, `"${pun}"`, 880);
    const gapTop = MAP_Y + 8 * T; // bottom of the map
    const punTop = gapTop + (bannerTop - gapTop - punLines.length * 48) / 2;
    punLines.forEach((l, i) => ctx.fillText(l, SIZE / 2, punTop + 38 + i * 48));

    ctx.fillStyle = COLORS.dim;
    ctx.font = `bold 26px ${FONT}`;
    ctx.fillText(SHOWN_LINK, SIZE / 2, SIZE - 62);
    return c;
  }

  function caption(r) {
    return `${lines(r).dare} Today's Pocket Dungeon Daily 👉 ${GAME_LINK}`;
  }

  // Copy image + caption. Must be called straight from a tap. Resolves to
  // 'both', 'image', 'text' or 'none' depending on what the phone allowed.
  async function copy(canvas, r) {
    const text = caption(r);
    const clip = navigator.clipboard;
    const hasItem = typeof ClipboardItem !== 'undefined' && clip && clip.write;
    const png = () => new Promise((res) => canvas.toBlob(res, 'image/png'));
    if (hasItem) {
      try {
        await clip.write([new ClipboardItem({
          'image/png': png(),
          'text/plain': new Blob([text], { type: 'text/plain' }),
        })]);
        return 'both';
      } catch {
        try {
          await clip.write([new ClipboardItem({ 'image/png': png() })]);
          return 'image';
        } catch {
          // fall through to text
        }
      }
    }
    try {
      await clip.writeText(text);
      return 'text';
    } catch {
      return 'none';
    }
  }

  return { draw, copy, caption, lines, PUNS, DARES };
})();
