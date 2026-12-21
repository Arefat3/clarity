// The top bar. It gets two props from App:
//   screen     -> which screen is showing now (so we can highlight that button)
//   onNavigate -> a function we call to change the screen
const links = [
  { id: 'home', label: 'Home' },
  { id: 'timer', label: '⏱️ Focus' },
  { id: 'notes', label: '📝 Notes' },
  { id: 'breathe', label: '🌬️ Breathe' },
]

export default function Header({ screen, onNavigate }) {
  return (
    <header className="bg-emerald-700 text-white shadow">
      <div className="max-w-3xl mx-auto p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <h1 className="text-2xl font-bold">🌿 Clarity</h1>

        <nav className="flex flex-col md:flex-row gap-2">
          {links.map((link) => (
            <button
              key={link.id}
              onClick={() => onNavigate(link.id)}
              className={
                'px-3 py-2 rounded-lg font-semibold transition hover:bg-emerald-600 ' +
                (screen === link.id ? 'bg-white text-emerald-800 hover:bg-white' : '')
              }
            >
              {link.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  )
}
