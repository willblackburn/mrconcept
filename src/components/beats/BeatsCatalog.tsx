import { Link } from '@tanstack/react-router';
import { motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { beatTagOptions, beats, type Beat, type BeatTag } from '../../data/beats';
import { useAudioStore } from '../../stores/audioStore';
import { cinematicEase } from '../../styles/motion';
import {
  CoverTile,
  MoreIcon,
  coverTileActionClassName,
  trackGridClassName,
} from '../audio/CoverTile';

function BeatTile({
  beat,
  index,
  isCurrent,
  playingThis,
  dimmed,
  scrollRoot,
  onSelect,
}: {
  beat: Beat;
  index: number;
  isCurrent: boolean;
  playingThis: boolean;
  dimmed: boolean;
  scrollRoot: RefObject<Element | null>;
  onSelect: (beat: Beat) => void;
}) {
  const tileRef = useRef<HTMLDivElement>(null);
  const enteredRef = useRef(false);
  const [inView, setInView] = useState(false);
  const enterDelay = enteredRef.current ? 0 : (index % 7) * 0.045;

  if (inView) {
    enteredRef.current = true;
  }

  useEffect(() => {
    const tile = tileRef.current;
    const root = scrollRoot.current;
    if (!tile || !root) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { root, threshold: 0.2, rootMargin: '0px 0px -8% 0px' },
    );

    observer.observe(tile);
    return () => observer.disconnect();
  }, [scrollRoot]);

  return (
    <motion.div
      ref={tileRef}
      initial={{ opacity: 0, y: 18 }}
      animate={
        inView
          ? { opacity: dimmed ? 0.7 : 1, y: 0 }
          : { opacity: 0, y: 18 }
      }
      transition={{
        duration: 0.5,
        ease: cinematicEase,
        delay: enterDelay,
      }}
      className='relative aspect-square w-full overflow-hidden bg-neutral-900'>
      <CoverTile
        id={beat.id}
        title={beat.title}
        imageSrc={beat.thumbnailSrc}
        playing={playingThis}
        current={isCurrent}
        onPlay={() => onSelect(beat)}
        action={
          <Link
            to='/beats/$slug'
            params={{ slug: beat.slug }}
            aria-label={`More about ${beat.title}`}
            className={coverTileActionClassName()}>
            <MoreIcon />
          </Link>
        }
      />
    </motion.div>
  );
}

function matchesTag(beat: Beat, tag: BeatTag | null) {
  if (!tag) {
    return true;
  }

  return beat.tags.includes(tag);
}

export function BeatsCatalog() {
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const currentTrack = useAudioStore((state) => state.currentTrack);
  const isPlaying = useAudioStore((state) => state.isPlaying);
  const pause = useAudioStore((state) => state.pause);
  const playTrack = useAudioStore((state) => state.playTrack);
  const [activeTag, setActiveTag] = useState<BeatTag | null>(null);
  const [bottom, setBottom] = useState(120);

  const visibleBeats = useMemo(
    () => beats.filter((beat) => matchesTag(beat, activeTag)),
    [activeTag],
  );

  useEffect(() => {
    const root = rootRef.current;
    const panel = root?.parentElement;
    if (!root || !panel) {
      return;
    }

    let plaqueName: HTMLElement | null = null;
    let nameObserver: ResizeObserver | null = null;

    const update = () => {
      plaqueName = document.getElementById('mrc-plaque-name');
      if (!plaqueName) {
        return;
      }

      const panelBox = panel.getBoundingClientRect();
      const nameBox = plaqueName.getBoundingClientRect();
      if (nameBox.height < 8) {
        return;
      }

      setBottom(Math.max(0, Math.round(panelBox.bottom - nameBox.top + 16)));
    };

    const panelObserver = new ResizeObserver(update);
    panelObserver.observe(panel);
    window.addEventListener('resize', update);

    const findPlaque = window.setInterval(() => {
      update();
      if (plaqueName && !nameObserver) {
        nameObserver = new ResizeObserver(update);
        nameObserver.observe(plaqueName);
        window.clearInterval(findPlaque);
      }
    }, 80);

    return () => {
      panelObserver.disconnect();
      nameObserver?.disconnect();
      window.clearInterval(findPlaque);
      window.removeEventListener('resize', update);
    };
  }, []);

  const playingBeatId =
    isPlaying &&
    currentTrack &&
    beats.some((item) => item.id === currentTrack.id)
      ? currentTrack.id
      : null;

  const selectBeat = (beat: Beat) => {
    if (currentTrack?.id === beat.id && isPlaying) {
      pause();
      return;
    }

    playTrack(beat);
  };

  return (
    <div
      ref={rootRef}
      data-beats-catalog=''
      className='absolute inset-x-0 top-0 z-20 flex flex-col'
      style={{ bottom }}>
      <div
        role='group'
        aria-label='Beat tags'
        className='relative z-30 shrink-0 touch-pan-x overflow-x-auto overflow-y-hidden overscroll-x-contain pb-3 scrollbar-none sm:pb-5'>
        <div className='flex w-max flex-nowrap items-baseline gap-x-3 sm:gap-x-6'>
        {beatTagOptions.map((tag) => {
          const selected = activeTag === tag;

          return (
            <button
              key={tag}
              type='button'
              aria-pressed={selected}
              onClick={() => {
                setActiveTag(selected ? null : tag);
              }}
              className={`shrink-0 font-light text-[0.6rem] tracking-widest uppercase outline-none sm:text-[0.85rem] sm:tracking-[0.14em] lg:text-[1.05rem] lg:tracking-[0.16em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink/70 ${
                selected || !activeTag ? 'text-ink' : 'text-ink/40'
              }`}>
              #{tag}
            </button>
          );
        })}
        </div>
      </div>
      <div
        ref={listRef}
        className='min-h-0 flex-1 overflow-y-auto overscroll-contain scrollbar-none'>
        <div className={trackGridClassName}>
          {visibleBeats.map((beat, index) => {
            const isCurrent = currentTrack?.id === beat.id;

            return (
              <BeatTile
                key={beat.id}
                beat={beat}
                index={index}
                isCurrent={isCurrent}
                playingThis={isCurrent && isPlaying}
                dimmed={Boolean(playingBeatId && !isCurrent)}
                scrollRoot={listRef}
                onSelect={selectBeat}
              />
            );
          })}
        </div>
        {visibleBeats.length === 0 ? (
          <p className='pt-6 text-[0.65rem] tracking-[0.16em] text-ink/60 uppercase'>
            No beats for these filters
          </p>
        ) : null}
      </div>
    </div>
  );
}
