import { Outlet, createFileRoute, notFound } from '@tanstack/react-router'
import { beatsUnlocked } from '../data/navLinks'

export const Route = createFileRoute('/beats')({
  beforeLoad: () => {
    if (!beatsUnlocked) {
      throw notFound()
    }
  },
  component: BeatsLayout,
})

function BeatsLayout() {
  return <Outlet />
}
