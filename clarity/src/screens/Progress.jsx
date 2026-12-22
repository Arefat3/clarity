function sameDay(a,b) {
  return a.toDateString() === b.toDateString()
}

// Progress only calculates from saved focus blocks. It stores nothing itself.
export default function Progress({ rows }) {
  const today = new Date()
  // One entry per day, from six days ago up to today.
  const days = Array.from({length:7}, (_,i)=>{
    const date = new Date(today)
    date.setDate(today.getDate() - 6 + i)
    const blocks = rows.filter(row => sameDay(new Date(row.ended_at), date))
    const done = blocks.filter(row => row.completed)
    return { date, count:blocks.length, finished:done.length,
      minutes:done.reduce((sum,row)=>sum+row.minutes,0) }
  })
  // sum('minutes') adds that number up over all seven days.
  const sum = key => days.reduce((total,d)=>total+d[key],0)
  const max = Math.max(...days.map(d=>d.minutes),1) // tallest bar; at least 1 to avoid 0 / 0
  // Completion rate = completed blocks / all blocks that were started and ended
  const rate = sum('count') ? Math.round(sum('finished') / sum('count') * 100) + '%' : '—'
  return <section className="page">
    <h1>Progress</h1>
    <p>Completed timer minutes over the last seven days</p>
    <dl className="grid grid-cols-3 gap-2 text-center">
      {[['Today',days[6].minutes],['7 days',sum('minutes')],['Completion',rate]].map(([label,value])=>
        <div key={label}><dt className="text-sm">{label}</dt><dd className="text-3xl font-semibold">{value}</dd></div>)}
    </dl>
    <ol className="grid grid-cols-7 gap-1 text-center text-sm">{days.map(d=>
      <li className="flex h-40 flex-col justify-end gap-1" key={d.date.toDateString()}>
        {d.minutes}
        <div className="mx-auto w-3/5 rounded-t bg-pine" style={{height:Math.max(2,100*d.minutes/max)}} />
        {d.date.toLocaleDateString('en',{weekday:'short'})}
      </li>)}</ol>
    <p className="text-sm">{sum('finished')} of {sum('count')} blocks completed. Early endings count toward the rate only. Breaks are excluded.</p>
    <h2 className="font-serif text-3xl font-semibold">Recent sessions</h2>
    {!rows.length && <p>Finish a focus block to see it here.</p>}
    <ul className="divide-y divide-ink/20">{rows.slice(0,12).map(row=>
      <li className="py-3" key={row.id}>
        <strong className="[overflow-wrap:anywhere]">{row.task || 'Focus time'}</strong>
        <p>{row.completed ? row.minutes+' min completed' : 'Ended early after '+ Math.floor(row.seconds/60)+'m '+row.seconds%60+'s'}
          {row.cycle_round && ' · Round '+row.cycle_round} · {new Date(row.ended_at).toLocaleString()}</p>
      </li>)}</ul>
    {rows.length >= 500 && <small>Based on loaded records. Cloud history loads the latest 500 sessions.</small>}
  </section>
}
