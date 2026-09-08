import { useEffect } from 'react'
import { isFeaturedTrack } from '../../data/tracks'
import { useAudioStore } from '../../stores/audioStore'
import { usePrefsStore } from '../../stores/prefsStore'
import { AUDIO_ELEMENT_ID } from './player'

export function AudioEngine() {
  const muted = useAudioStore((state) => state.muted)

  useEffect(() => {
    for (const stray of document.querySelectorAll('audio[data-playback-engine]')) {
      if (stray instanceof HTMLAudioElement) {
        stray.pause()
        stray.remove()
      }
    }

    const player = document.getElementById(AUDIO_ELEMENT_ID)
    if (!(player instanceof HTMLAudioElement)) {
      return
    }

    const onEnded = () => {
      const { currentTrack, nextTrack, pause } = useAudioStore.getState()
      if (isFeaturedTrack(currentTrack) && usePrefsStore.getState().autoplay) {
        nextTrack()
        return
      }

      pause()
    }

    const pauseForBackground = () => {
      useAudioStore.getState().pause(true)
    }

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        pauseForBackground()
      }
    }

    player.addEventListener('ended', onEnded)
    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('pagehide', pauseForBackground)
    window.addEventListener('freeze', pauseForBackground)

    return () => {
      player.removeEventListener('ended', onEnded)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('pagehide', pauseForBackground)
      window.removeEventListener('freeze', pauseForBackground)
    }
  }, [])

  return <audio id={AUDIO_ELEMENT_ID} preload="auto" hidden muted={muted} />
}
