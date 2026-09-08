import { Outlet, createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/beats')({
  beforeLoad: () => {
    throw redirect({ to: '/', replace: true })
  },
  component: BeatsLayout,
})

function BeatsLayout() {
  return <Outlet />
}
