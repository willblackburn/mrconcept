import { useRouterState } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { tracks } from '../../data/tracks';
import { useAudioStore } from '../../stores/audioStore';
import {
  coverToneFilterClassName,
  coverToneOverlayClassName,
} from '../../styles/mediaTone';
import { cinematicEase } from '../../styles/motion';
import { ThumbnailWaveform } from './ThumbnailWaveform';

const DRAWER_IDLE_MS = 4000;

function DrawerIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox='0 0 24 24'
      fill='none'
      aria-hidden='true'
      className='size-3.5 sm:size-4'>
      <path
        d={open ? 'M5 9.5 12 16.5 19 9.5' : 'M5 14.5 12 7.5 19 14.5'}
        stroke='currentColor'
        strokeWidth='1.5'
      />
    </svg>
  );
}

export function AudioControls() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });
  const hidden =
    pathname === '/studio' || pathname.startsWith('/listen/');
  const currentTrack = useAudioStore((state) => state.currentTrack);
  const isPlaying = useAudioStore((state) => state.isPlaying);
  const pause = useAudioStore((state) => state.pause);
  const setTrack = useAudioStore((state) => state.setTrack);
  const [open, setOpen] = useState(false);
  const idleTimer = useRef(0);

  const clearIdle = () => {
    window.clearTimeout(idleTimer.current);
  };

  const hideDrawer = () => {
    clearIdle();
    setOpen(false);
  };

  const pingDrawer = () => {
    setOpen(true);
    clearIdle();
    idleTimer.current = window.setTimeout(() => {
      setOpen(false);
    }, DRAWER_IDLE_MS);
  };

  useEffect(() => {
    return () => {
      clearIdle();
    };
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        clearIdle();
        setOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const selectTrack = (index: number) => {
    pingDrawer();

    if (currentTrack?.id === tracks[index]?.id && isPlaying) {
      pause();
      return;
    }

    setTrack(index);
  };

  if (hidden) {
    return null;
  }

  return (
    <div
      className='relative z-40 w-full shrink-0'
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') {
          pingDrawer();
        }
      }}
      onPointerMove={(event) => {
        if (open && event.pointerType === 'mouse') {
          pingDrawer();
        }
      }}
      onPointerLeave={() => {
        clearIdle();
        idleTimer.current = window.setTimeout(() => {
          setOpen(false);
        }, DRAWER_IDLE_MS);
      }}>
      <div
        id='track-drawer'
        role='group'
        aria-label='Track playlist'
        aria-hidden={!open}
        inert={!open}
        className={`grid transition-[grid-template-rows] duration-500 ${
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}>
        <div className='overflow-hidden'>
          <div className='px-[max(1.25rem,env(safe-area-inset-left))] pt-3 pr-[max(1.25rem,env(safe-area-inset-right))] pb-2 sm:px-8 sm:pt-4'>
            <div
              dir='rtl'
              className='overflow-x-auto overscroll-x-contain scrollbar-none'
              onScroll={pingDrawer}>
              <div dir='ltr' className='flex w-max touch-pan-x items-end gap-3 text-ink'>
                {tracks.map((track, index) => {
              const isCurrent = currentTrack?.id === track.id;
              const playingThis = isCurrent && isPlaying;
              const label = playingThis
                ? `Pause ${track.title}`
                : `Play ${track.title}`;

              return (
                <button
                  key={track.id}
                  type='button'
                  tabIndex={open ? 0 : -1}
                  aria-label={label}
                  aria-current={isCurrent ? 'true' : undefined}
                  aria-pressed={playingThis}
                  onClick={() => {
                    selectTrack(index);
                  }}
                  className={`relative size-14 shrink-0 overflow-hidden bg-neutral-900 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-white/80 sm:size-16 ${
                    playingThis ? 'opacity-100' : 'opacity-70'
                  }`}>
                  <img
                    src={track.thumbnailSrc}
                    alt=''
                    className={`h-full w-full object-cover ${coverToneFilterClassName}`}
                    onError={(event) => {
                      event.currentTarget.style.visibility = 'hidden';
                    }}
                  />
                  <span
                    aria-hidden='true'
                    className={`absolute inset-0 ${coverToneOverlayClassName}`}
                  />
                  <AnimatePresence>
                    {playingThis ? (
                      <motion.div
                        key={track.id}
                        className='absolute inset-0'
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.35, ease: cinematicEase }}>
                        <ThumbnailWaveform trackId={track.id} />
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </button>
              );
            })}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className='flex justify-center pb-[env(safe-area-inset-bottom)]'>
        <button
          type='button'
          aria-expanded={open}
          aria-controls='track-drawer'
          aria-label={open ? 'Hide tracks' : 'Show tracks'}
          onClick={() => {
            if (open) {
              hideDrawer();
              return;
            }

            pingDrawer();
          }}
          className='flex h-5 w-8 items-end justify-center text-ink/40 outline-none sm:h-6 sm:w-9 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink/50'>
          <DrawerIcon open={open} />
        </button>
      </div>
    </div>
  );
}
