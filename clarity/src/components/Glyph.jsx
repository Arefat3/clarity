const paths = {
  spark: 'M10 3Q10 11 2 12Q10 13 10 21Q11 13 18 12Q11 11 10 3ZM19 2v6M16 5h6',
  leaf: 'M20 3C18 6 3 3 4 15C7 23 23 20 20 3ZM3 21L15 10',
  wind: 'M3 8h10a3 3 0 1 0-3-3M2 12h17a2 2 0 1 0-2-2M4 16h9a3 3 0 1 1-3 3',
  sun:'M12 3v2m0 14v2M3 12h2m14 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
  moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11ZM17 3v6m-3-3h6',
  box:'M8 4H5a1 1 0 0 0-1 1v3m0 8v3a1 1 0 0 0 1 1h3m8 0h3a1 1 0 0 0 1-1v-3m0-8V5a1 1 0 0 0-1-1h-3M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  waves:'M2 7q3-4 10 0t10 0M2 12q3-4 10 0t10 0M2 17q3-4 10 0t10 0',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  check:'M4 12l5 5 11-11',
  edit:'M4 20l4-1L21 6l-3-3L5 16zM14 7l3 3',
  trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
  book:'M5 20V5a2 2 0 0 1 2-2h12v15H7a2 2 0 0 0 0 4h12M9 3v15',
  chart:'M4 19v-5M10 19V8M16 19V4M22 19V11',
  calendar:'M4 5h16v15H4zM4 10h16M8 3v4m8-4v4M9 15l2 2 4-4',
  arrow:'M4 12h16m-6-6 6 6-6 6',
  target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
}
export default function Glyph({ name, size = 18 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>
}
