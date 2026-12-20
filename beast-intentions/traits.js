// Traits: every gilded beast has one, so a beast you know by heart can still surprise you. The rules are in monsters.js.
export const TRAITS = {
  vampire: { n: 'Vampire', t: 'It heals by half the harm it does you.', col: '#e8485a' },
  thorny: { n: 'Thorny', t: 'Blade and hammer blows prick you back.', col: '#7ad858' },
  furious: { n: 'Furious', t: 'Below half health, it hits much harder.', col: '#ff8a2c' },
  armoured: { n: 'Armoured', t: 'Your first three blows do half damage.', col: '#9ab0c8' },
  toxic: { n: 'Toxic', t: 'Its solid hits leave you poisoned.', col: '#a8e04a' },
  drowsy: { n: 'Drowsy', t: 'It hits softer, but has far more health.', col: '#b8a0f0' },
};
export const randomTrait = (rnd = Math.random) => { const k = Object.keys(TRAITS); return k[rnd() * k.length | 0]; };
