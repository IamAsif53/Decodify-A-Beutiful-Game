/**
 * Authored "tape" lines for DJ Nibble, the Signal FM host.
 *
 * Pure data: no Phaser, no `@/` imports. These play whenever the AI is off,
 * rate-limited, offline or slow, so the radio never goes silent.
 * Keep every line at 60 characters or fewer.
 */

export type TapeKind =
  | 'intro_lcd'
  | 'intro_neon'
  | 'intro_glitch'
  | 'intro_default'
  | 'death_spike'
  | 'death_enemy'
  | 'death_fall'
  | 'death_many'
  | 'gate'
  | 'hint_generic';

export const TAPE: Record<TapeKind, string[]> = {
  intro_lcd: [
    'Green Glass is live. Four shades of fun, folks!',
    'Tuning to Green Glass. Smells like old batteries.',
    'Pocket-size picture, giant-size attitude. Go!',
    'This one is brought to you by one very tiny screen.',
    'Squint a little, courier. The signal is green.',
  ],
  intro_neon: [
    'Neon Dusk Strip is open. Mind the pink and teal!',
    'The lights are loud tonight. Flip with C, courier!',
    'Pink lane, teal lane, pick one. I will wait.',
    'Dusk on the strip. Your ride is glowing already.',
    'Two colors, one road. Swap lanes like you mean it!',
  ],
  intro_glitch: [
    'Chromatic Lag: what you see is a bit late. Hang on!',
    'Colors are splitting up. Do not take it personally.',
    'Static on the line, courier. Stay sharp out there.',
    'The picture is dizzy. Your jump does not have to be.',
    'Signal wobbles here. Trust your feet, not your eyes.',
  ],
  intro_default: [
    'Signal FM, comin\' at you through the static!',
    'DJ Nibble here, keeping the airwaves warm.',
    'You are tuned to Signal FM. Do not touch that dial!',
    'Next stop on the dial. Hold on to your antenna!',
    'Late night, loud static, good company. Let us roll!',
  ],
  death_spike: [
    'Spikes: 1, Courier: 0. Rematch?',
    'Ouch! Those spikes bite harder than my cooking.',
    'Sharp things are sharp. Noted. Go again!',
    'That floor had opinions. Try a higher jump.',
    'Pointy problem! Hop earlier next time.',
  ],
  death_enemy: [
    'A little critter got you. Show it who is boss!',
    'Rude! Try landing on its head next time.',
    'Static bug: 1, Courier: 0. Want a rematch?',
    'It bonked you. Bonk it back from above!',
    'Never fight a bug head-on. Jump on it!',
  ],
  death_fall: [
    'Down you went! The void is not a shortcut.',
    'Gravity wins this round. Back up you go!',
    'Bottomless pit has no bottom. Fun fact.',
    'Whoa, long drop! Watch the ledges, courier.',
    'Missed the platform by a hair. Go again!',
  ],
  death_many: [
    'Take a breath, courier. Every pro bounced here first.',
    'Plenty of tries left. You are closer than you think!',
    'Tough stretch, but I believe in you. One more!',
    'Even the best signal needs a few retries. Keep going!',
    'Slow down, look around, and then jump. You got this!',
  ],
  gate: [
    'Gate open! That is the sound of a good decode.',
    'Click! Word cracked. Nice reading, courier!',
    'Smooth decode! The road ahead is wide open.',
    'You cracked the cipher! DJ Nibble approves.',
    'Open sesame, or whatever that word was. Run!',
  ],
  hint_generic: [
    'Psst! Hunt the floating letters to spell the gate word.',
    'Missing a letter? Peek in the high spots and the corners.',
    'Letters hide in odd places. Look up, look down.',
    'Stuck? The gate wants a word. Go find its letters!',
    'Tip from the booth: grab every letter before the gate.',
  ],
};
