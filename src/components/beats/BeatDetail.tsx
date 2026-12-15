import { Link } from '@tanstack/react-router'
import { motion } from 'motion/react'
import { PlayControl } from '../audio/CoverTile'
import { beatEnquiryHref } from '../../data/contact'
import type { Beat } from '../../data/beats'
import {
  SplitArtwork,
  splitLineVariants,
} from '../layout/SplitArtwork'
import { useAudioStore } from '../../stores/audioStore'
import { cinematicEase } from '../../styles/motion'

export function BeatDetail({ beat }: { beat: Beat }) {
  const currentTrack = useAudioStore((state) => state.currentTrack)
  const isPlaying = useAudioStore((state) => state.isPlaying)
  const pause = useAudioStore((state) => state.pause)
  const playTrack = useAudioStore((state) => state.playTrack)
  const playingThis = currentTrack?.id === beat.id && isPlaying

  return (
    <SplitArtwork imageSrc={beat.thumbnailSrc}>
      <motion.p
        className="text-[0.95rem] tracking-[0.16em] text-ink uppercase sm:text-[1.75rem] sm:tracking-[0.2em]"
        variants={splitLineVariants}
        transition={{ duration: 0.45, ease: cinematicEase }}
      >
        {beat.title}
      </motion.p>
      {beat.tags.length > 0 ? (
        <motion.p
          className="mt-3 text-[0.55rem] tracking-widest text-ink/40 uppercase sm:text-[0.9rem] sm:tracking-[0.14em]"
          variants={splitLineVariants}
          transition={{ duration: 0.45, ease: cinematicEase }}
        >
          {beat.tags.map((tag) => `#${tag}`).join('  ·  ')}
        </motion.p>
      ) : null}
      {beat.description ? (
        <motion.p
          className="mt-4 max-w-xl text-[0.7rem] leading-relaxed tracking-[0.12em] text-ink/55 uppercase sm:text-[0.95rem] sm:tracking-[0.14em]"
          variants={splitLineVariants}
          transition={{ duration: 0.45, ease: cinematicEase }}
        >
          {beat.description}
        </motion.p>
      ) : null}
      <motion.div
        className="mt-6 flex flex-col items-start gap-4 sm:mt-8 sm:gap-5"
        variants={splitLineVariants}
        transition={{ duration: 0.45, ease: cinematicEase }}
      >
        <PlayControl
          title={beat.title}
          playing={playingThis}
          className="sm:size-12 lg:size-14"
          onPlay={() => {
            if (playingThis) {
              pause()
              return
            }

            playTrack(beat)
          }}
        />
        <a
          href={beatEnquiryHref(beat.title)}
          className="w-fit text-[0.95rem] tracking-[0.16em] text-ink/50 uppercase sm:text-[1.75rem] sm:tracking-[0.2em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink/70"
        >
          Enquire
        </a>
        <Link
          to="/beats"
          activeOptions={{ exact: true }}
          className="w-fit text-[0.7rem] tracking-[0.16em] text-ink/40 uppercase sm:text-[0.95rem] sm:tracking-[0.18em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink/70"
        >
          Beats
        </Link>
      </motion.div>
    </SplitArtwork>
  )
}
