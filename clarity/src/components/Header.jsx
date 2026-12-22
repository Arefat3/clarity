// The top bar. It gets two props from App:
//   screen     -> which screen is showing now (so we can mark that link)
//   onNavigate -> a function we call to change the screen
// Only screens that work are listed. Add Progress, settings and an account
// menu here once they exist.
const links = [
  { id: 'focus', label: 'Focus' },
  { id: 'notes', label: 'Notes' },
  { id: 'breathe', label: 'Breathe' },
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

export default function Header({ screen, onNavigate }) {
  return (
    <header className="relative w-full">
      <div className="flex min-h-18 flex-wrap items-center justify-between max-[465px]:justify-center gap-x-6 gap-y-1 px-5 py-3 md:min-h-20 md:px-12">
        <button
          onClick={() => onNavigate('focus')}
          aria-label="Clarity, go to Focus"
          className="flex min-h-11 items-center gap-2 rounded-md text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pine"
        >
          <Mark />
          <span className="font-serif font-semibold text-3xl leading-none md:text-4xl">Clarity</span>
        </button>

        <nav aria-label="Main">
          <ul className="flex items-center gap-1 sm:gap-6">
            {links.map((link) => {
              const active = screen === link.id
              return (
                <li key={link.id}>
                  <button
                    onClick={() => onNavigate(link.id)}
                    aria-current={active ? 'page' : undefined}
                    className={
                      'relative flex min-h-11 items-center rounded-md px-3 text-lg transition-colors ' +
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
      </div>
    </header>
  )
}
