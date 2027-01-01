// Result card (Daily, or an Endless bust): a 1080x1080 pixel-art image to share, plus copy-to-clipboard.

const Card = (() => {
  const SIZE = 1080;
  const GAME_LINK = 'https://davidseow.github.io/game/pocket-heist/';
  const SHARE_LINK = `${GAME_LINK}?utm_source=share`; // so Google Analytics can count who came from a card
  const SHOWN_LINK = GAME_LINK.replace('https://', '');
  const FONT = 'ui-monospace, Menlo, Consolas, monospace';
  // Neon night: deep purple with hot-pink accents.
  const COLORS = { bg: '#1a0b2e', panel: '#2a1450', accent: '#ff4fa3', text: '#f7f2ff', dim: '#b9a3d9', ink: '#1a0b2e' };

  // Fake news headlines about the run.
  const PUNS = [
    'FLORIDA MAN RESISTS ARREST USING ONLY FLIP-FLOP, CONFIDENCE',
    'LOCAL MAN STEALS GOLF CART, CALLS IT "A LIFESTYLE"',
    'GATOR SEEN DRIVING GETAWAY CAR; POLICE SAY "HONESTLY, FAIR"',
    'MAN ARMED WITH POOL NOODLE DECLARES HIMSELF "A THREAT"',
    'MALL COPS WARN PUBLIC: "HE IS SUNBURNT AND HE IS ANGRY"',
    'SUSPECT FLEES SCENE, RETURNS FOR FORGOTTEN SLUSHIE',
    'LAWN FLAMINGO USED IN CRIME FOR 4TH TIME THIS WEEK',
    'WITNESS DESCRIBES SUSPECT AS "MOIST, WEARING CAP BACKWARDS"',
    'MAN EATS GATOR TOOTH, FEELS "HONESTLY GREAT"',
    'CLIP-ON MUSTACHE FOOLS ENTIRE MALL SECURITY TEAM',
    'HEAT ADVISORY ISSUED; MAN SAYS "I AM THE HEAT"',
    'TASER BOUNCES OFF POOL NOODLE, PHYSICISTS BAFFLED',
    'FOOD COURT EVACUATED AFTER "COP SANDWICH" INCIDENT',
    'MAN CRASHES INTO WALL ON PURPOSE, CALLS IT PARKOUR',
    'SUSPECT LAST SEEN DOING DONUTS IN A BOAT-SHOW PARKING LOT',
    'FLORIDA MAN DENIES BEING FLORIDA MAN, IS FLORIDA MAN',
    'CRIME SPREE PAUSED FOR AFTERNOON THUNDERSTORM',
    'MAN BODY-SLAMS MALL COP, APOLOGISES, DOES IT AGAIN',
    'GETAWAY CAR ALSO A BOAT, POLICE "NOT EQUIPPED FOR THIS"',
    'LOCAL GATOR NAMED ACCOMPLICE, LAWYERS UP',
    'MAN YEETS FLAMINGO INTO CANAL, FLAMINGO FINE',
    'EARLY BIRD SPECIAL ROBBED AT 4:15 PM',
    'MAN FLEES ON STOLEN MOBILITY SCOOTER, TOP SPEED 6 MPH',
    'MALL COP UNION DEMANDS BETTER TASERS, SNACKS',
    'SUNSCREEN FOUND AT SCENE, UNOPENED',
  ];

  // Challenges to friends. {n} is the block reached.
  const DARES = [
    'Block {n}. Beat that or you owe me bail money.',
    'Block {n}. The mall cops asked about you. They have tasers.',
    "Block {n}. Floor it, or don't. Coward.",
    'Block {n}. Grab a gator and get going.',
    'Block {n}. Wanted level: you, apparently.',
    'Block {n}. My pool noodle has more courage than you.',
    'Block {n}. The getaway car is running. Are you?',
    "Block {n}. Beat me and I'll shave my mustache.",
    'Block {n}. Bring sunscreen. You will need it.',
    "Block {n}. You couldn't outrun a mall cop on a Segway.",
    'Block {n}. Same streets, same cops, no excuses.',
    'Block {n}. Swipe like the cops are behind you. They are.',
    'Block {n}. Your move, tourist.',
    'Block {n}. Winner buys the next round of slushies.',
    'Block {n}. Go full Florida. I dare you.',
    "Block {n}. Top that and I'll give you my flamingo.",
    'Block {n}. One try, no bail. Gulp.',
    'Block {n}. Ride or die. Mostly die.',
    "Block {n}. Don't leave me in the getaway car alone.",
    'Block {n}. The gator believes in you. I do not.',
  ];

  // Dares that only make sense for the Daily (one try, same map for all).
  const DAILY_ONLY = new Set(['Block {n}. One try, no bail. Gulp.', 'Block {n}. Same streets, same cops, no excuses.']);

  // Same pun and dare for everyone on the same day.
  function pickLine(list, seed) {
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
    return list[(h >>> 0) % list.length];
  }

  // Daily: one line per day. Endless: r.seed picks new lines each bust.
  function lines(r) {
    const seed = r.seed || r.date;
    return {
      pun: pickLine(PUNS, `${seed}:pun`),
      dare: pickLine(r.endless ? DARES.filter((d) => !DAILY_ONLY.has(d)) : DARES, `${seed}:dare`)
        .replace('{n}', r.floor),
    };
  }

  // Endless subtitle: how the run compares with the best before it.
  function bustLine(r) {
    if (r.newBest) return 'NEW BEST!';
    if (r.floor === r.best) return 'BUSTED · MATCHED YOUR BEST';
    return `BUSTED · BEST ${r.best} (${r.best - r.floor} SHORT)`;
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

  // r: { date, label, floor, kills, turns, relics, map: [one string per row], goblins: [[x,y]], at: [x,y] }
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
    ctx.fillStyle = COLORS.accent;
    ctx.font = `bold 76px ${FONT}`;
    ctx.fillText('GATOR GRAB AUTO 6', SIZE / 2, 150);
    ctx.fillStyle = COLORS.dim;
    ctx.font = `bold 36px ${FONT}`;
    if (r.endless) ctx.fillStyle = r.newBest ? COLORS.accent : COLORS.text;
    const sub = r.endless ? bustLine(r) : ['DAILY', r.label, r.rule].filter(Boolean).join(' · ');
    ctx.fillText(sub.toUpperCase(), SIZE / 2, 205);

    // Mini map of the floor where the run ended, at the largest
    // whole scale that fits a 448px box (8x8 tiles at 7x), centred in it.
    const MAP_BOX = 448;
    const n = r.map.length;
    const S = Math.floor(MAP_BOX / (n * 8));
    const T = 8 * S;
    const MAP_X = 96 + (MAP_BOX - n * T) / 2;
    const MAP_Y = 250 + (MAP_BOX - n * T) / 2;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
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
    stat('stairs', String(r.floor), 'BLOCK', 260);
    stat('goblin', String(r.kills), r.kills === 1 ? 'KO' : 'KOS', 380);
    if (r.endless) {
      // One label: a new record, else cash lost at the bust (pink), else the record.
      const pink = r.newBestCash ? 'NEW BEST CASH' : r.lostCash ? `LOST $${r.lostCash.toLocaleString()}` : '';
      stat(r.sprite || 'player', `$${r.cash.toLocaleString()}`,
        pink || `CASH · BEST $${r.bestCash.toLocaleString()}`, 500);
      if (pink) { // redraw the label in pink
        ctx.fillStyle = COLORS.accent;
        ctx.fillText(pink, COL_X + 90, 580);
      }
    } else {
      stat(r.sprite || 'player', String(r.turns), 'TURNS', 500);
    }
    const held = (r.relics || []).filter(Boolean);
    if (held.length) {
      held.forEach((id, i) => Sprites.drawAt(ctx, id, COL_X + i * 88, 625, false, 8));
    } else {
      ctx.fillStyle = COLORS.dim;
      ctx.font = `bold 28px ${FONT}`;
      ctx.fillText('NO LOOT', COL_X, 665);
    }

    // Laid out from the bottom up: link, pink challenge banner above it, and the
    // pun centred in the space between the map and the banner.
    const { pun, dare } = lines(r);
    ctx.textAlign = 'center';
    ctx.font = `bold 34px ${FONT}`;
    const dareLines = wrap(ctx, dare, 840);
    const bannerH = 36 + dareLines.length * 42;
    const bannerTop = SIZE - 100 - bannerH;
    ctx.fillStyle = COLORS.accent;
    ctx.fillRect(80, bannerTop, SIZE - 160, bannerH);
    ctx.fillStyle = COLORS.ink;
    dareLines.forEach((l, i) => ctx.fillText(l, SIZE / 2, bannerTop + 48 + i * 42));

    // A near miss (busted 1-3 steps from the car) takes the pun's place.
    const near = r.carSteps > 0 && r.carSteps <= 3
      && (r.carSteps === 1 ? '1 STEP FROM THE CAR!' : `${r.carSteps} STEPS FROM THE CAR`);
    const punFont = `${near ? '' : 'italic '}bold 40px ${FONT}`;
    ctx.fillStyle = COLORS.text;
    ctx.font = punFont;
    const punLines = near ? [near] : wrap(ctx, `"${pun}"`, 880);
    let gapTop = 250 + MAP_BOX; // bottom of the map box
    if (r.tagline) { // pink line under the map: next unlock, or Daily streak
      ctx.fillStyle = COLORS.accent;
      ctx.font = `bold 32px ${FONT}`;
      ctx.fillText(r.tagline, SIZE / 2, gapTop + 44);
      gapTop += 56;
      ctx.fillStyle = COLORS.text;
      ctx.font = punFont;
    }
    const punTop = gapTop + (bannerTop - gapTop - punLines.length * 48) / 2;
    punLines.forEach((l, i) => ctx.fillText(l, SIZE / 2, punTop + 38 + i * 48));

    ctx.fillStyle = COLORS.dim;
    ctx.font = `bold 26px ${FONT}`;
    ctx.fillText(SHOWN_LINK, SIZE / 2, SIZE - 62);
    return c;
  }

  function caption(r) {
    if (r.endless) return `${lines(r).dare} Gator Grab Auto 6 👉 ${SHARE_LINK}`;
    const streak = r.streak >= 2 ? ` (${r.streak}-day streak)` : '';
    return `${lines(r).dare} Today's Gator Grab Auto 6 Daily${streak} 👉 ${SHARE_LINK}`;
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
