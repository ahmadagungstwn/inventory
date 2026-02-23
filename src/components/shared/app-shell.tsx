import { Box, ChartColumn, Menu, Rows3, Workflow } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', label: 'Dashboard', icon: ChartColumn },
  { to: '/products', label: 'Products', icon: Rows3 },
  { to: '/movements/new', label: 'New Movement', icon: Workflow },
]

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="space-y-2">
      {navItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
              isActive
                ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
            )
          }
          end={item.to === '/'}
        >
          <item.icon className="size-4" />
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}

export function AppShell() {
  return (
    <div className="min-h-screen bg-[radial-gradient(90%_120%_at_0%_0%,color-mix(in_oklab,var(--color-chart-2)_15%,transparent)_0%,transparent_60%),linear-gradient(180deg,color-mix(in_oklab,var(--background)_95%,white)_0%,var(--background)_45%)]">
      <div className="mx-auto grid max-w-[1440px] gap-6 px-4 py-4 sm:px-6 lg:grid-cols-[260px_1fr] lg:py-6">
        <aside className="hidden rounded-2xl border border-sidebar-border bg-sidebar p-4 lg:block">
          <Link to="/" className="mb-6 flex items-center gap-2 px-2">
            <Box className="size-5 text-sidebar-primary" />
            <span className="text-sm font-semibold tracking-wide text-sidebar-foreground">
              Inventory Ledger
            </span>
          </Link>
          <SidebarNav />
        </aside>

        <div className="space-y-4">
          <header className="flex items-center justify-between rounded-2xl border border-border/80 bg-card/90 p-3 backdrop-blur">
            <div className="flex items-center gap-3 lg:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="icon" aria-label="Open navigation">
                    <Menu className="size-4" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-72 bg-sidebar">
                  <SheetHeader>
                    <SheetTitle className="flex items-center gap-2 text-sidebar-foreground">
                      <Box className="size-4 text-sidebar-primary" />
                      Inventory Ledger
                    </SheetTitle>
                  </SheetHeader>
                  <div className="mt-4">
                    <SidebarNav />
                  </div>
                </SheetContent>
              </Sheet>
              <p className="text-sm font-semibold">Inventory Ledger</p>
            </div>
            <div className="ml-auto flex items-center gap-2 rounded-xl bg-secondary/70 px-3 py-1">
              <span className="size-2 rounded-full bg-chart-2" />
              <p className="text-xs font-medium text-muted-foreground">
                Central Warehouse Monitor
              </p>
            </div>
          </header>

          <main className="rounded-2xl border border-border/80 bg-card/95 p-4 shadow-sm sm:p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
