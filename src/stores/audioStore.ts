import { create } from 'zustand'
import { pausePlayer, startTrack } from '../components/audio/player'
import { featuredTrackAt, tracks, type Track } from '../data/tracks'

type AudioState = {
  currentTrack: Track | null
  queue: Track[]
  /** Homepage featured playlist index. Beats do not change this. */
  currentTrackIndex: number
  isPlaying: boolean
  loop: boolean
  currentTime: number
  duration: number
  volume: number
  muted: boolean
  play: () => void
  pause: (immediate?: boolean) => void
  togglePlayback: () => void
  toggleMute: () => void
  toggleLoop: () => void
  setLoop: (loop: boolean) => void
  nextTrack: () => void
  previousTrack: () => void
  setTrack: (index: number) => void
  playTrack: (track: Track, queue?: Track[]) => void
  setCurrentTime: (time: number) => void
  setDuration: (duration: number) => void
  setVolume: (volume: number) => void
}

function trackAt(index: number): Track | null {
  return featuredTrackAt(index)
}

export const useAudioStore = create<AudioState>((set, get) => ({
  queue: tracks,
  currentTrackIndex: 0,
  currentTrack: trackAt(0),
  isPlaying: false,
  loop: false,
  currentTime: 0,
  duration: 0,
  volume: 1,
  muted: false,

  play: () => {
    const track = get().currentTrack
    if (!track) return
    set({ isPlaying: true })
    void startTrack(track, get().volume)
  },

  pause: (immediate = false) => {
    set({ isPlaying: false })
    void pausePlayer({ immediate })
  },

  togglePlayback: () => {
    if (get().isPlaying) {
      get().pause()
      return
    }

    get().play()
  },

  toggleMute: () => {
    set({ muted: !get().muted })
  },

  toggleLoop: () => {
    set({ loop: !get().loop })
  },

  setLoop: (loop) => {
    set({ loop })
  },

  nextTrack: () => {
    if (tracks.length === 0) return

    const nextIndex = (get().currentTrackIndex + 1) % tracks.length
    get().setTrack(nextIndex)
  },

  previousTrack: () => {
    if (tracks.length === 0) return

    const previousIndex =
      (get().currentTrackIndex - 1 + tracks.length) % tracks.length
    get().setTrack(previousIndex)
  },

  setTrack: (index) => {
    const track = trackAt(index)
    if (!track) return

    set({
      queue: tracks,
      currentTrackIndex: index,
      currentTrack: track,
      currentTime: 0,
      duration: 0,
      isPlaying: true,
    })
    void startTrack(track, get().volume)
  },

  playTrack: (track, queue) => {
    const featuredIndex = tracks.findIndex((item) => item.id === track.id)
    const playingFeatured = featuredIndex !== -1 && !queue

    set({
      currentTrack: track,
      currentTrackIndex: playingFeatured
        ? featuredIndex
        : get().currentTrackIndex,
      queue: queue ?? (playingFeatured ? tracks : [track]),
      currentTime: 0,
      duration: 0,
      isPlaying: true,
    })
    void startTrack(track, get().volume)
  },

  setCurrentTime: (time) => {
    set({ currentTime: time })
  },

  setDuration: (duration) => {
    set({ duration })
  },

  setVolume: (volume) => {
    set({ volume: Math.min(1, Math.max(0, volume)) })
  },
}))
