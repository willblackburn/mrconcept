import { Link } from '@tanstack/react-router'
import { motion } from 'motion/react'
import { useNavStore } from '../../stores/navStore'
import { cinematicEase } from '../../styles/motion'

export function Logo() {
  const close = useNavStore((state) => state.close)

  return (
    <motion.h1
      className="m-0 text-[1.25rem] font-normal tracking-[0.2em] text-ink/95 sm:text-[2.25rem] sm:tracking-[0.22em]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.9, ease: cinematicEase }}
    >
      <Link
        to="/"
        onClick={close}
        className="rounded-sm focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-ink/70"
      >
        <span aria-hidden="true">MRC</span>
        <span className="sr-only">
          Mr Concept — Music Producer and Mixing Engineer
        </span>
      </Link>
    </motion.h1>
  )
}
