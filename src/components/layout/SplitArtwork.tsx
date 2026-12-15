import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import {
  coverToneFilterClassName,
  coverToneOverlayClassName,
} from '../../styles/mediaTone'
import { cinematicEase } from '../../styles/motion'

const listVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1, delayChildren: 0.28 },
  },
}

export const splitLineVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
}

export function SplitArtwork({
  imageSrc,
  children,
}: {
  imageSrc: string
  children: ReactNode
}) {
  return (
    <main className="fixed inset-0 z-30 flex flex-col bg-page px-[max(1.25rem,env(safe-area-inset-left))] pt-20 pr-[max(1.25rem,env(safe-area-inset-right))] pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-8 sm:pt-24 sm:pb-8">
      <motion.div
        className="grid min-h-0 flex-1 grid-cols-1 content-start gap-8 overflow-y-auto overscroll-contain lg:grid-cols-2 lg:gap-16 lg:overflow-hidden"
        initial="hidden"
        animate="visible"
        variants={listVariants}
      >
        <motion.div
          className="relative aspect-square w-full self-start overflow-hidden bg-neutral-900"
          variants={splitLineVariants}
          transition={{ duration: 0.45, ease: cinematicEase }}
        >
          <img
            src={imageSrc}
            alt=""
            className={`absolute inset-0 h-full w-full object-cover ${coverToneFilterClassName}`}
          />
          <span
            aria-hidden="true"
            className={`absolute inset-0 ${coverToneOverlayClassName}`}
          />
        </motion.div>
        <div className="flex min-h-0 min-w-0 flex-col lg:overflow-y-auto lg:overscroll-contain">
          <div className="hidden min-h-0 flex-1 lg:block" aria-hidden="true" />
          <div className="min-w-0 shrink-0">{children}</div>
          <div className="hidden min-h-0 flex-1 lg:block" aria-hidden="true" />
        </div>
      </motion.div>
    </main>
  )
}
