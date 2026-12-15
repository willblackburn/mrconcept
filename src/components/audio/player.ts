import type { Track } from '../../data/tracks'

export const AUDIO_ELEMENT_ID = 'mrc-player'

/** Fade length for play, pause, and track changes. */
export const AUDIO_FADE_MS = 1800

let operationId = 0
let fadeFrame = 0

function beginOperation() {
  if (fadeFrame) {
    cancelAnimationFrame(fadeFrame)
    fadeFrame = 0
  }

  operationId += 1
  return operationId
}

function isCurrent(id: number) {
  return id === operationId
}

function fadeVolume(
  player: HTMLAudioElement,
  to: number,
  durationMs: number,
  id: number,
) {
  const from = player.volume
  if (durationMs <= 0 || Math.abs(from - to) < 0.001) {
    player.volume = to
    return Promise.resolve()
  }

  const start = performance.now()

  return new Promise<void>((resolve) => {
    const tick = (now: number) => {
      if (!isCurrent(id)) {
        resolve()
        return
      }

      const t = Math.min(1, (now - start) / durationMs)
      const eased = t * t * (3 - 2 * t)
      player.volume = from + (to - from) * eased

      if (t < 1) {
        fadeFrame = requestAnimationFrame(tick)
        return
      }

      player.volume = to
      fadeFrame = 0
      resolve()
    }

    fadeFrame = requestAnimationFrame(tick)
  })
}

export function getPlayer(): HTMLAudioElement | null {
  if (typeof document === 'undefined') {
    return null
  }

  const player = document.getElementById(AUDIO_ELEMENT_ID)
  return player instanceof HTMLAudioElement ? player : null
}

export async function startTrack(track: Track, targetVolume = 1) {
  const player = getPlayer()
  if (!player) {
    return
  }

  const id = beginOperation()
  const switching = player.dataset.trackId !== track.id
  const isAudible = !player.paused && player.volume > 0.01

  if (switching) {
    if (isAudible) {
      await fadeVolume(player, 0, AUDIO_FADE_MS, id)
      if (!isCurrent(id)) {
        return
      }
    }

    player.src = track.audioSrc
    player.dataset.trackId = track.id
    player.volume = 0
  }

  if (player.paused) {
    try {
      await player.play()
    } catch {
      return
    }

    if (!isCurrent(id)) {
      return
    }
  }

  await fadeVolume(player, targetVolume, AUDIO_FADE_MS, id)
}

export async function restartCurrentTrack(targetVolume = 1) {
  const player = getPlayer()
  if (!player) {
    return
  }

  const id = beginOperation()
  player.currentTime = 0
  player.volume = targetVolume

  if (player.paused) {
    try {
      await player.play()
    } catch {
      return
    }

    if (!isCurrent(id)) {
      return
    }
  }
}

export async function pausePlayer(options?: { immediate?: boolean }) {
  const player = getPlayer()
  if (!player) {
    return
  }

  const id = beginOperation()

  if (!options?.immediate) {
    await fadeVolume(player, 0, AUDIO_FADE_MS, id)
    if (!isCurrent(id)) {
      return
    }
  }

  player.volume = 0
  player.pause()
}
