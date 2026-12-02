import type { CSSProperties } from 'react'
import { createFileRoute, Link, Outlet } from '@tanstack/react-router'
import { AppSidebar } from './-components/sidebar'
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { buttonVariants } from '#/components/ui/button'
import { IconTrash } from '@tabler/icons-react'

export const Route = createFileRoute('/_authenticated/dashboard')({
  component: DashboardLayout,
})

function DashboardLayout() {
  const { auth } = Route.useRouteContext()
  return (
    <SidebarProvider
      style={
        {
          '--sidebar-width': '17rem',
          '--sidebar-width-icon': 'calc(var(--spacing) * 14)',
        } as CSSProperties
      }
    >
      <AppSidebar user={auth} />
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center justify-between gap-2 px-4">
          <SidebarTrigger aria-label="Toggle sidebar" />
          <Link
            to="/dashboard/trash"
            activeOptions={{ exact: true }}
            activeProps={{
              className: 'bg-foreground/12 text-foreground',
            }}
            className={buttonVariants({
              variant: 'ghost',
              className: `group relative flex size-9 shrink-0 items-center justify-start overflow-hidden whitespace-nowrap px-0 transition-[width,background-color,color] duration-200 ease-out hover:w-28`,
            })}
          >
            <span className="absolute left-0 flex size-8 shrink-0 items-center justify-center">
              <IconTrash className="size-4" />
            </span>

            <span className="ml-9 max-w-0 overflow-hidden text-xs opacity-0 transition-all duration-200 ease-out group-hover:ml-9 group-hover:max-w-16 group-hover:opacity-100">
              Trash
            </span>
          </Link>
        </header>
        <div className="flex flex-1 flex-col gap-4 p-6 pt-4">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
