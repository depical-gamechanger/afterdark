const playerState = { playing: false, progress: 42, volume: 70 };

export function togglePlayback(button) {
  playerState.playing = !playerState.playing;
  if (button) button.textContent = playerState.playing ? '❚❚' : '▶';
  document.dispatchEvent(new CustomEvent('afterdark:playback', { detail: { ...playerState } }));
  return playerState.playing;
}

export function setVolume(value) {
  playerState.volume = Math.max(0, Math.min(100, Number(value)));
  return playerState.volume;
}
