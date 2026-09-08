import { Link } from '@tanstack/react-router';
import { motion } from 'motion/react';
import { beatEnquiryHref } from '../../data/contact';
import type { Beat } from '../../data/beats';
import { useAudioStore } from '../../stores/audioStore';
import {
  coverToneFilterClassName,
  coverToneOverlayClassName,
} from '../../styles/mediaTone';
import { cinematicEase } from '../../styles/motion';

const listVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1, delayChildren: 0.28 },
  },
};

const lineVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

export function BeatDetail({ beat }: { beat: Beat }) {
  const currentTrack = useAudioStore((state) => state.currentTrack);
  const isPlaying = useAudioStore((state) => state.isPlaying);
  const pause = useAudioStore((state) => state.pause);
  const playTrack = useAudioStore((state) => state.playTrack);
  const isCurrent = currentTrack?.id === beat.id;
  const playingThis = isCurrent && isPlaying;

  return (
    <main className='fixed inset-0 z-30 overflow-y-auto overscroll-contain bg-page'>
      <motion.div
        className='grid min-h-full grid-cols-1 content-start gap-8 px-[max(1.25rem,env(safe-area-inset-left))] pt-20 pr-[max(1.25rem,env(safe-area-inset-right))] pb-32 sm:px-8 sm:pt-24 sm:pb-40 lg:grid-cols-2 lg:items-center lg:gap-16'
        initial='hidden'
        animate='visible'
        variants={listVariants}>
        <motion.div
          className='relative w-full justify-self-start overflow-hidden bg-neutral-900 lg:max-w-[min(100%,calc(100dvh-16rem))]'
          variants={lineVariants}
          transition={{ duration: 0.45, ease: cinematicEase }}>
          <img
            src={beat.thumbnailSrc}
            alt=''
            className={`aspect-square h-auto w-full object-cover ${coverToneFilterClassName}`}
          />
          <span
            aria-hidden='true'
            className={`absolute inset-0 ${coverToneOverlayClassName}`}
          />
        </motion.div>
        <div className='min-w-0'>
          <motion.p
            className='text-[0.95rem] tracking-[0.16em] text-ink uppercase sm:text-[1.75rem] sm:tracking-[0.2em]'
            variants={lineVariants}
            transition={{ duration: 0.45, ease: cinematicEase }}>
            {beat.title}
          </motion.p>
          {beat.tags.length > 0 ? (
            <motion.p
              className='mt-3 text-[0.55rem] tracking-widest text-ink/40 uppercase sm:text-[0.9rem] sm:tracking-[0.14em]'
              variants={lineVariants}
              transition={{ duration: 0.45, ease: cinematicEase }}>
              {beat.tags.join('  ·  ')}
            </motion.p>
          ) : null}
          {beat.description ? (
            <motion.p
              className='mt-4 max-w-xl text-[0.7rem] leading-relaxed tracking-[0.12em] text-ink/55 uppercase sm:text-[0.95rem] sm:tracking-[0.14em]'
              variants={lineVariants}
              transition={{ duration: 0.45, ease: cinematicEase }}>
              {beat.description}
            </motion.p>
          ) : null}
          <motion.div
            className='mt-6 flex flex-col gap-3 sm:mt-8 sm:gap-4'
            variants={lineVariants}
            transition={{ duration: 0.45, ease: cinematicEase }}>
            <button
              type='button'
              onClick={() => {
                if (playingThis) {
                  pause();
                  return;
                }

                playTrack(beat);
              }}
              className='w-fit text-[0.95rem] tracking-[0.16em] text-ink uppercase sm:text-[1.75rem] sm:tracking-[0.2em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink/70'>
              {playingThis ? 'Pause' : 'Play'}
            </button>
            <a
              href={beatEnquiryHref(beat.title)}
              className='w-fit text-[0.95rem] tracking-[0.16em] text-ink/50 uppercase sm:text-[1.75rem] sm:tracking-[0.2em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink/70'>
              Enquire
            </a>
            <Link
              to='/beats'
              activeOptions={{ exact: true }}
              className='w-fit text-[0.7rem] tracking-[0.16em] text-ink/40 uppercase sm:text-[0.95rem] sm:tracking-[0.18em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink/70'>
              Beats
            </Link>
          </motion.div>
        </div>
      </motion.div>
    </main>
  );
}
