// The welcome screen. onNavigate comes from App so the big buttons
// can jump straight into a feature.
//
// TODO (Partner B, Saturday): rewrite the text in your own words and
// pick your 2–3 main colours.
export default function Home({ onNavigate }) {
  return (
    <section className="text-center flex flex-col items-center gap-6 py-8">
      <p className="text-6xl">🌿</p>
      <h2 className="text-3xl md:text-4xl font-bold text-emerald-800">
        Find your focus.
      </h2>
      <p className="text-lg text-stone-700 max-w-xl">
        Phones buzz, tabs pile up and attention scatters. Clarity gives you one
        quiet place to work in focused blocks, breathe and clear your head.
      </p>

      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={() => onNavigate('timer')}
          className="bg-emerald-700 text-white text-lg font-bold px-6 py-3 rounded-xl shadow transition hover:bg-emerald-800"
        >
          Start a focus session
        </button>
        <button
          onClick={() => onNavigate('breathe')}
          className="bg-white text-emerald-800 text-lg font-bold px-6 py-3 rounded-xl shadow transition hover:bg-emerald-50"
        >
          Take a breath
        </button>
      </div>
    </section>
  )
}
