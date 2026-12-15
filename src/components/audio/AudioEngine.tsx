import { useEffect } from 'react'
import { isFeaturedTrack } from '../../data/tracks'
import { useAudioStore } from '../../stores/audioStore'
import { usePrefsStore } from '../../stores/prefsStore'
import { AUDIO_ELEMENT_ID, restartCurrentTrack } from './player'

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
      const state = useAudioStore.getState()
      if (state.loop && state.currentTrack) {
        useAudioStore.setState({ isPlaying: true })
        void restartCurrentTrack(state.volume)
        return
      }

      const queue = state.queue
      const index = queue.findIndex((item) => item.id === state.currentTrack?.id)
      const following = queue[index + 1]
      if (queue.length > 1 && index >= 0 && following) {
        state.playTrack(following, queue)
        return
      }

      if (isFeaturedTrack(state.currentTrack) && usePrefsStore.getState().autoplay) {
        state.nextTrack()
        return
      }

      state.pause()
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
