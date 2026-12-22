// Workspace owns navigation and passes the current account and save status.
const links = [
  { id: 'focus', label: 'Focus' },
  { id: 'notes', label: 'Notes' },
  { id: 'breathe', label: 'Breathe' },
  { id: 'progress', label: 'Progress' },
]

// The Clarity mark: an open circle with a dot.
function Mark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className="h-8 w-8 shrink-0">
      <path
        d="M24.5 9.5A11 11 0 1 0 24.5 22.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="25" cy="16" r="2.8" fill="currentColor" />
    </svg>
  )
}

export default function Header({ screen, onNavigate, user, leave, pending }) {
  return (
    <header className="relative w-full">
      <div className="flex min-h-18 flex-wrap items-center justify-between max-lg:justify-center gap-x-6 gap-y-1 px-5 py-3 md:min-h-20 md:px-12">
        <button
          onClick={() => onNavigate('focus')}
          aria-label="Clarity, go to Focus"
          className="flex min-h-11 items-center gap-2 rounded-md text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pine"
        >
          <Mark />
          <span className="font-serif font-semibold text-3xl leading-none md:text-4xl">Clarity</span>
        </button>

        <nav className="max-lg:order-last max-lg:w-full" aria-label="Main">
          <ul className="flex flex-wrap items-center justify-center gap-0 sm:gap-6">
            {links.map((link) => {
              const active = screen === link.id
              return (
                <li key={link.id}>
                  <button
                    onClick={() => onNavigate(link.id)}
                    aria-current={active ? 'page' : undefined}
                    className={
                      'relative flex min-h-11 items-center rounded-md px-1.5 text-sm sm:px-3 sm:text-lg transition-colors ' +
                      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine ' +
                      (active
                        ? 'font-semibold text-ink after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:rounded-full after:bg-ink'
                        : 'text-ink/80 hover:text-ink')
                    }
                  >
                    {link.label}
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>
        <div className="flex items-center gap-3 text-sm">
          <span className="max-w-36 truncate">{user.email || 'Local demo'}</span>
          <button className="link" disabled={pending} onClick={leave}>{user.email ? 'Sign out' : 'Clear data'}</button>
        </div>
      </div>
    </header>
  )
}
