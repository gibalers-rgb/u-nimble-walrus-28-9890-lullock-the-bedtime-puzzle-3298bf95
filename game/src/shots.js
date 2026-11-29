// shots.js — deterministic screenshot scenes. The same game, opened with a
// query (?shot=start | dim | breath), settles into one moment of the
// session so the maker can photograph it: the bright start, the deep dim
// night, and the closing breathing cue. These are real renders of the app.
export function applyShotToGame(game, shot) {
  if (shot === 'start') {
    // Bright opening: no stars home yet, the moon a thin crescent.
    return;
  }
  if (shot === 'dim') {
    game.puzzle.applyShot('dim');
    game.dimmer.stepDown(4, 5);
    game.dimmer.level = 0.8;
    game.phase = 'puzzle';
    return;
  }
  if (shot === 'breath') {
    for (let i = 0; i < 5; i += 1) game.puzzle.settled[i] = true;
    game.puzzle.settledCount = 5;
    game.dimmer.stepDown(5, 5);
    game.dimmer.level = 1;
    game.phase = 'breath';
    game.breath.phase = 'in';
    game.breath.phaseSeconds = 2.2;
    return;
  }
}
