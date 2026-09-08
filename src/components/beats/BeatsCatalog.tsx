import { Link } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import {
  beatBpms,
  beatGenres,
  beatKeys,
  beatMoods,
  beats,
  type Beat,
  type BeatBpm,
  type BeatGenre,
  type BeatKey,
  type BeatMood,
} from '../../data/beats';
import { useAudioStore } from '../../stores/audioStore';
import {
  coverToneFilterClassName,
  coverToneOverlayClassName,
} from '../../styles/mediaTone';
import { cinematicEase } from '../../styles/motion';
import { ThumbnailWaveform } from '../audio/ThumbnailWaveform';

type GenreFilter = 'All' | BeatGenre;
type MoodFilter = 'All' | BeatMood;
type BpmFilter = 'All' | BeatBpm;
type KeyFilter = 'All' | BeatKey;

function PlayIcon() {
  return (
    <svg viewBox='0 0 12 12' className='size-2.5 sm:size-3' aria-hidden='true'>
      <path d='M3 1.5v9l8-4.5z' fill='currentColor' />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox='0 0 12 12' className='size-2.5 sm:size-3' aria-hidden='true'>
      <path d='M2.5 1.5h2.2v9H2.5zm4.8 0h2.2v9H7.3z' fill='currentColor' />
    </svg>
  );
}

function MoreIcon() {
  return (
    <svg viewBox='0 0 12 12' className='size-2.5 sm:size-3' aria-hidden='true'>
      <circle cx='2.2' cy='6' r='1' fill='currentColor' />
      <circle cx='6' cy='6' r='1' fill='currentColor' />
      <circle cx='9.8' cy='6' r='1' fill='currentColor' />
    </svg>
  );
}

const genreOptions: GenreFilter[] = ['All', ...beatGenres];
const moodOptions: MoodFilter[] = ['All', ...beatMoods];
const bpmOptions: BpmFilter[] = ['All', ...beatBpms];
const keyOptions: KeyFilter[] = ['All', ...beatKeys];

function FilterSelect<T extends string | number>({
  label,
  value,
  options,
  open,
  onOpen,
  onClose,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly T[];
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onChange: (value: T) => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      return;
    }

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        onClose();
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose, open]);

  return (
    <div ref={rootRef} className='relative min-w-0'>
      <button
        type='button'
        aria-haspopup='listbox'
        aria-expanded={open}
        aria-label={`${label} ${value}`}
        onClick={() => {
          if (open) {
            onClose();
            return;
          }

          onOpen();
        }}
        className='flex w-full min-w-0 items-center gap-1 text-left uppercase outline-none sm:gap-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink/70'>
        <span className='shrink-0 text-[0.55rem] tracking-widest text-ink/60 sm:text-[0.9rem] sm:tracking-[0.14em] lg:text-[1.1rem] lg:tracking-[0.16em]'>
          {label}
        </span>
        <span
          className={`min-w-0 flex-1 truncate text-[0.55rem] tracking-widest text-ink sm:text-[0.9rem] sm:tracking-[0.14em] lg:text-[1.1rem] lg:tracking-[0.16em] ${
            String(value) === 'All' ? 'max-sm:hidden' : ''
          }`}>
          {value}
        </span>
        <svg
          viewBox='0 0 8 8'
          className={`size-1.5 shrink-0 text-ink/60 sm:size-2.5 ${open ? 'rotate-180' : ''}`}
          aria-hidden='true'>
          <path d='M1 2.5 4 6 7 2.5' fill='none' stroke='currentColor' />
        </svg>
      </button>
      {open ? (
        <ul
          role='listbox'
          aria-label={label}
          className='absolute top-full left-0 z-40 mt-2 w-[calc(100%+0.75rem)] -translate-x-3 bg-page py-1.5 pl-3'>
          {options.map((option) => {
            const selected = option === value;

            return (
              <li key={String(option)}>
                <button
                  type='button'
                  role='option'
                  aria-selected={selected}
                  onClick={() => {
                    onChange(option);
                    onClose();
                  }}
                  className={`block w-full truncate py-1.5 text-left text-[0.55rem] tracking-widest uppercase sm:py-2 sm:text-[0.9rem] sm:tracking-[0.14em] lg:text-[1.1rem] lg:tracking-[0.16em] ${
                    selected ? 'text-ink' : 'text-ink/40'
                  }`}>
                  {option}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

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
  const playLabel = playingThis ? `Pause ${beat.title}` : `Play ${beat.title}`;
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
      <button
        type='button'
        aria-label={playLabel}
        aria-current={isCurrent ? 'true' : undefined}
        aria-pressed={playingThis}
        onClick={() => onSelect(beat)}
        className='absolute inset-0 z-[1] outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white/80'>
        <img
          src={beat.thumbnailSrc}
          alt=''
          className={`h-full w-full object-cover ${coverToneFilterClassName}`}
        />
        <span
          aria-hidden='true'
          className={`absolute inset-0 ${coverToneOverlayClassName}`}
        />
        <AnimatePresence>
          {playingThis ? (
            <motion.div
              key={beat.id}
              className='pointer-events-none absolute inset-0'
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: cinematicEase }}>
              <ThumbnailWaveform trackId={beat.id} />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </button>
      <div className='absolute right-1.5 bottom-1.5 z-10 flex gap-1 sm:right-2.5 sm:bottom-2.5 sm:gap-1.5'>
        <span
          aria-hidden='true'
          className='pointer-events-none flex size-8 items-center justify-center bg-black/45 text-white sm:size-9'>
          {playingThis ? <PauseIcon /> : <PlayIcon />}
        </span>
        <Link
          to='/beats/$slug'
          params={{ slug: beat.slug }}
          aria-label={`More about ${beat.title}`}
          className='flex size-8 items-center justify-center bg-black/45 text-white outline-none sm:size-9 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white/80'>
          <MoreIcon />
        </Link>
      </div>
    </motion.div>
  );
}

function matchesFilters(
  beat: Beat,
  genre: GenreFilter,
  mood: MoodFilter,
  bpm: BpmFilter,
  key: KeyFilter,
) {
  if (genre !== 'All' && beat.genre !== genre) return false;
  if (mood !== 'All' && beat.mood !== mood) return false;
  if (bpm !== 'All' && beat.bpm !== bpm) return false;
  if (key !== 'All' && beat.key !== key) return false;
  return true;
}

export function BeatsCatalog() {
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const currentTrack = useAudioStore((state) => state.currentTrack);
  const isPlaying = useAudioStore((state) => state.isPlaying);
  const pause = useAudioStore((state) => state.pause);
  const playTrack = useAudioStore((state) => state.playTrack);
  const [genre, setGenre] = useState<GenreFilter>('All');
  const [mood, setMood] = useState<MoodFilter>('All');
  const [bpm, setBpm] = useState<BpmFilter>('All');
  const [key, setKey] = useState<KeyFilter>('All');
  const [openFilter, setOpenFilter] = useState<
    'genre' | 'mood' | 'bpm' | 'key' | null
  >(null);
  const [bottom, setBottom] = useState(120);

  const visibleBeats = useMemo(
    () => beats.filter((beat) => matchesFilters(beat, genre, mood, bpm, key)),
    [bpm, genre, key, mood],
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
      <div className='relative z-30 grid shrink-0 grid-cols-4 gap-1.5 pb-3 sm:gap-6 sm:pb-5'>
        <FilterSelect
          label='Genre'
          value={genre}
          options={genreOptions}
          open={openFilter === 'genre'}
          onOpen={() => setOpenFilter('genre')}
          onClose={() => setOpenFilter(null)}
          onChange={setGenre}
        />
        <FilterSelect
          label='Mood'
          value={mood}
          options={moodOptions}
          open={openFilter === 'mood'}
          onOpen={() => setOpenFilter('mood')}
          onClose={() => setOpenFilter(null)}
          onChange={setMood}
        />
        <FilterSelect
          label='BPM'
          value={bpm}
          options={bpmOptions}
          open={openFilter === 'bpm'}
          onOpen={() => setOpenFilter('bpm')}
          onClose={() => setOpenFilter(null)}
          onChange={setBpm}
        />
        <FilterSelect
          label='Key'
          value={key}
          options={keyOptions}
          open={openFilter === 'key'}
          onOpen={() => setOpenFilter('key')}
          onClose={() => setOpenFilter(null)}
          onChange={setKey}
        />
      </div>
      <div
        ref={listRef}
        className='min-h-0 flex-1 overflow-y-auto overscroll-contain scrollbar-none'>
        <div className='grid grid-cols-2 gap-2.5 sm:grid-cols-7 sm:gap-3'>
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
