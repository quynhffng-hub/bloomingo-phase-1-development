import { NavLink, Outlet, ScrollRestoration, Link } from 'react-router-dom'
import { navItems, paths } from '@/app/navigation'
import { Logo } from '@/components/brand/Logo'
import { TieuAi } from '@/components/mascot/TieuAi'
import { tieuAi } from '@/data/mascot/tieuAi'
import { cn } from '@/utils/cn'

function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-surface focus:px-4 focus:py-2 focus:font-semibold focus:shadow-lift"
    >
      Bỏ qua đến nội dung chính
    </a>
  )
}

function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line/80 bg-surface/80 px-4 py-6 backdrop-blur-md lg:flex">
      <Link to={paths.home} className="mb-8 rounded-xl px-2" aria-label="Bloomingo — về Trang chủ">
        <Logo size="md" showTagline />
      </Link>
      <nav aria-label="Điều hướng chính">
        <ul className="flex flex-col gap-1">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[15px] font-semibold transition',
                    isActive ? 'bg-blossom-100 text-blossom-700' : 'text-ink-muted hover:bg-cream-200 hover:text-ink',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={cn(
                        'grid size-9 place-items-center rounded-xl transition',
                        isActive ? 'bg-surface text-blossom-600 shadow-soft' : 'bg-cream-200/70 group-hover:bg-surface',
                      )}
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    {label}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <Link
        to={paths.pet}
        className="mt-auto flex items-center gap-3 rounded-3xl bg-gradient-to-br from-blossom-100 to-lilac-100 p-3 ring-1 ring-blossom-200 transition hover:shadow-soft"
      >
        <TieuAi className="size-14 shrink-0" label={null} animated={false} />
        <span className="text-sm leading-snug">
          <span className="block font-display font-extrabold text-ink">{tieuAi.name}</span>
          <span className="text-ink-muted">Bạn đồng hành của bạn</span>
        </span>
      </Link>
    </aside>
  )
}

function MobileTopBar() {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line/70 bg-cream/85 px-4 backdrop-blur-md lg:hidden">
      <Link to={paths.home} className="rounded-xl" aria-label="Bloomingo — về Trang chủ">
        <Logo size="sm" />
      </Link>
      <Link to={paths.pet} className="rounded-full" aria-label={`Gặp ${tieuAi.name}`}>
        <TieuAi className="size-10" label={null} animated={false} />
      </Link>
    </header>
  )
}

function MobileTabBar() {
  return (
    <nav
      aria-label="Điều hướng chính"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line/80 bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <ul className="mx-auto grid max-w-xl grid-cols-6">
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold leading-none transition',
                  isActive ? 'text-blossom-700' : 'text-ink-muted hover:text-ink',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span className={cn('grid h-7 w-11 place-items-center rounded-full transition', isActive && 'bg-blossom-100')}>
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="whitespace-nowrap">{label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export function AppLayout() {
  return (
    <div className="min-h-dvh">
      <SkipLink />
      <Sidebar />
      <MobileTopBar />
      <main id="main" tabIndex={-1} className="outline-none lg:pl-64">
        <div className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6 sm:px-6 sm:pt-8 lg:px-10 lg:pb-12 lg:pt-10">
          <Outlet />
        </div>
      </main>
      <MobileTabBar />
      <ScrollRestoration />
    </div>
  )
}
