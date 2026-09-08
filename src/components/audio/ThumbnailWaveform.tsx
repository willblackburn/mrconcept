import { useEffect, useRef } from 'react';
import { getPlayer } from './player';

function progressFromPlayer(trackId: string) {
  const player = getPlayer();
  if (!player || player.dataset.trackId !== trackId) {
    return 0;
  }

  const duration = player.duration;
  if (!Number.isFinite(duration) || duration <= 0) {
    return 0;
  }

  return Math.min(1, Math.max(0, player.currentTime / duration));
}

export function ThumbnailWaveform({ trackId }: { trackId: string }) {
  const fillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const apply = () => {
      const fill = fillRef.current;
      if (fill) {
        fill.style.transform = `scaleX(${progressFromPlayer(trackId)})`;
      }
    };

    apply();

    let frame = 0;
    const tick = () => {
      apply();
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [trackId]);

  return (
    <div className='pointer-events-none absolute inset-0' aria-hidden='true'>
      <div
        ref={fillRef}
        className='absolute inset-0 origin-left bg-white/20'
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
}
