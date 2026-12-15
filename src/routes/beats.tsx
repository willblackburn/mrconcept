import { Outlet, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/beats')({
  component: BeatsLayout,
})

function BeatsLayout() {
  return <Outlet />
}
