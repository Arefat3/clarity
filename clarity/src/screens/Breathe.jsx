// Breathing exercise (Feature 3). Empty on purpose for now.
//
// Later plan: a circle that grows on "breathe in" and shrinks on
// "breathe out", with patterns like box breathing (4-4-4-4).
export default function Breathe() {
  return (
    <section className="mx-auto flex w-full max-w-190 flex-col items-center gap-4 text-center">
      <h1 className="font-serif text-[clamp(2.25rem,5vw,4rem)] leading-[1.05] tracking-tight text-ink">Breathe</h1>
      <p className="text-xl text-ink/85">Guided breathing is coming soon.</p>
    </section>
  )
}
