const byId = id => document.getElementById(id)
const [metric, condition, task, types, standings] = ['metric','condition','task','types','standings'].map(byId)
const mean = xs => xs.reduce((a,b)=>a+b,0)/xs.length

function readTable(csv, tasks) {
  const [header,...lines] = csv.trim().split(/\r?\n/)
  const columns = header.split(',').map(s=>s.trim())
  const rows = new Map()
  for (const line of lines) {
    const cells = line.split(',').map(s=>s.trim())
    const get = key => cells[columns.indexOf(key)]
    const name = get('task')
    if (!tasks.includes(name) || rows.has(name)) throw Error('Check task: '+name)
    function number(key) {
      const value = Number(get(key))
      if (!get(key) || !Number.isFinite(value) || value<0 || (key!=='efficiency' && value>100))
        throw Error('Check '+name+' / '+key)
      return value
    }
    const values = ['sr','lscr'].map(k=>{
      const v = ['none','equi','inv','full'].map(c=>number(k+'_'+c))
      return [mean(v),...v]
    })
    rows.set(name,{values,eff:number('efficiency'),demo:get('status')!=='measured'})
  }
  return tasks.map(name=>{
    if (!rows.has(name)) throw Error('Missing task: '+name)
    return rows.get(name)
  })
}

function rankMethods(entries) {
  // Assign ranks before applying any method-type filter.
  entries.sort((a,b)=>(b.value ?? -Infinity)-(a.value ?? -Infinity))
  let rank = 0
  for (const [index,entry] of entries.entries()) {
    if (entry.value == null) continue
    if (!index || entry.value !== entries[index-1].value) rank = index+1
    entry.rank = rank
  }
  return entries
}

function showSummary(rows, methods, configurations) {
  const sr = mean(rows.map(r=>r.values[0][0]))
  const lscr = mean(rows.map(r=>r.values[1][0]))
  const score = .45*(sr+lscr) + 10*mean(rows.map(r=>r.eff))
  const demo = rows.some(r=>r.demo)
  const scores = methods.map(p=>p.score).filter(Number.isFinite)
  const position = '#' + (1 + scores.filter(n=>n>score).length)
  byId('overall-sr').textContent = Number(sr.toFixed(2))+'%'
  byId('sr-status').textContent = demo ? '· demo' : ''
  byId('overall-score').textContent = score.toFixed(1)
  byId('setups').textContent = configurations.length
  byId('position').textContent = position
  byId('rank-note').textContent = demo ? 'Demo ranking' : 'Local ranking'
  byId('score-note').textContent = position+' of '+(scores.length+1)+(demo?' · demo':' · local')
  byId('rank').hidden = false
  return score
}

async function load() {
  const [snapshot,csv] = await Promise.all(['bench2dex.json?v=2','dexloong.csv'].map(async path=>{
    const response = await fetch(path, path.endsWith('.csv') ? {cache:'no-cache'} : {})
    if (!response.ok) throw Error('Cannot load '+path)
    return response.text()
  }))
  const {tasks,methods,ids,configurations,devices} = JSON.parse(snapshot)
  const rows = readTable(csv,tasks)
  const score = showSummary(rows, methods, configurations)
  tasks.forEach(name=>task.add(new Option(name)))
  setupGallery(tasks,ids,devices)
  const groups = {
    Agent:'Robot-use agents', WAM:'World action models', VLA:'Vision-language-action models',
    IL:'Imitation learning', VTAM:'Visuo-tactile action models', VTWAM:'Visuo-tactile world action models'
  }
  const aliases = {'World action model':'WAM','Visuo-tactile action model':'VTAM','Visuo-tactile world action model':'VTWAM'}
  let filter = 'All'
  const previewSize = 5
  const toggle = byId('expand-board')
  let expanded = false
  toggle.onclick = ()=>{
    expanded = !expanded
    render()
    if (!expanded && byId('leaderboard').getBoundingClientRect().top < 0) {
      byId('leaderboard').scrollIntoView({block:'start'})
    }
  }
  for (const key of ['All','Agent']) {
    const button = document.createElement('button')
    button.textContent = key
    button.title = groups[key] || 'All method types'
    button.onclick = ()=>{filter=key; render()}
    types.append(button)
  }
  function render() {
    const k = metric.selectedIndex
    const t = task.selectedIndex, c = condition.selectedIndex
    const selected = t ? [rows[t-1]] : rows
    const avg = i=>mean(selected.map(r=>r.values[i][c]))
    const ours = k===2 ? score : avg(k)
    const value = p=>k===2?p.score:p.values[t][k][c]
    const demo = selected.some(r=>r.demo)
    const entries = methods.map(p=>({name:p.name,type:aliases[p.type]||p.type,value:value(p)}))
    entries.push({name:'DexLoong', type:'Agent', value:ours, own:true})
    const ranked = rankMethods(entries)
    const matches = ranked.filter(entry=>filter==='All'||entry.type===filter)
    const visible = expanded ? matches : matches.slice(0,previewSize)
    toggle.hidden = matches.length <= previewSize
    toggle.setAttribute('aria-expanded',String(expanded))
    toggle.textContent = expanded ? 'Show fewer' : 'Show all '+matches.length+' methods'
    for (const btn of types.children) btn.setAttribute('aria-pressed',btn.textContent===filter)
    byId('metric-heading').textContent = metric.selectedOptions[0].textContent+' ↓'
    byId('count').textContent = visible.length+' of '+matches.length+' methods'+(filter==='All'?'':' · overall ranks')
    standings.replaceChildren()
    for (const entry of visible) {
      const row = standings.insertRow()
      row.className = 'row'+(entry.own?' ours':'')+(entry.rank?'':' missing')
      const place = row.insertCell()
      place.className = 'place'
      place.textContent = entry.rank ?? '—'
      const name = document.createElement('th')
      name.scope = 'row'
      name.textContent = entry.name
      row.append(name)
      if (entry.own) {
        const note = document.createElement('span')
        note.className = 'source'
        note.textContent = demo?'Demo':'Self-reported'
        name.append(note)
      }
      const tag = document.createElement('span')
      tag.className = 'tag'
      tag.textContent = tag.dataset.type = entry.type
      tag.title = groups[entry.type]
      row.insertCell().append(tag)
      const n = entry.value
      const display = n==null?'—':n.toFixed(2)+(k===2?'':'%')
      const bar = n==null?'':`<div aria-hidden="true" class="track"><i style="width:${Math.min(100,n)}%"></i></div>`
      row.insertCell().innerHTML = `<div class="measure">${bar}<b>${display}</b></div>`
    }
  }
  metric.onchange = ()=>{
    if (metric.selectedIndex===2) {
      task.selectedIndex = condition.selectedIndex = 0
    }
    render()
  }
  for (const select of [task,condition]) select.onchange=()=>{
    if (metric.selectedIndex===2) metric.selectedIndex=0
    render()
  }
  render()
}
load().catch(error=>byId('count').textContent=error.message)

async function availableVideos() {
  // The local preview lists files directly. Pages produces videos.json at build time.
  if (['localhost','127.0.0.1','[::1]'].includes(location.hostname)) {
    const listing = await fetch('videos/')
    const doc = new DOMParser().parseFromString(await listing.text(),'text/html')
    return new Set(Array.from(doc.links,link=>link.getAttribute('href')))
  }
  const response = await fetch('videos.json')
  if (!response.ok) throw Error('Video list unavailable')
  const paths = await response.json()
  return new Set(paths.filter(path=>path.startsWith('/videos/')).map(path=>path.slice(8)))
}

function setupGallery(tasks,ids,devices) {
  const buttons = [...byId('environments').querySelectorAll('button')]
  let active = buttons[0]
  let files = new Set()
  const cards = tasks.map((name,index)=>{
    const card = document.createElement('article')
    const placeholder = document.createElement('div')
    const link = document.createElement('a')
    link.href = '#leaderboard'
    link.textContent = ids[index]+' · '+name
    link.onclick = ()=>{
      if (metric.selectedIndex===2) metric.selectedIndex=0
      task.selectedIndex=index+1
      condition.selectedIndex=buttons.indexOf(active)+1
      types.firstElementChild.click()
    }
    const equipment = document.createElement('dl')
    equipment.className = 'equipment'
    const {arm,hand} = devices[ids[index]]
    for (const [label,model] of [['Robot arm',arm],['Hand',hand]]) {
      const dt = document.createElement('dt')
      const dd = document.createElement('dd')
      dt.textContent = label
      dd.textContent = model
      equipment.append(dt,dd)
    }
    card.append(placeholder,link,equipment)
    byId('grid').append(card)
    return {card,placeholder}
  })
  const playback = new IntersectionObserver(entries=>{
    for (const entry of entries) if (!entry.isIntersecting) entry.target.pause()
  })
  function showEnvironment(button) {
    active = button
    const env = active.dataset.env
    for (const btn of buttons) btn.setAttribute('aria-pressed',btn===active)
    cards.forEach(({card,placeholder},index)=>{
      const previous = card.querySelector('video')
      if (previous) {
        playback.unobserve(previous)
        previous.pause()
        previous.onerror = null
        previous.removeAttribute('src')
        previous.load()
        previous.replaceWith(placeholder)
      }
      placeholder.textContent = active.textContent+' · Video coming soon'
      let file = ids[index]+'_'+env+'.mp4'
      if (env==='none' && !files.has(file)) file = ids[index]+'.mp4'
      if (!files.has(file)) return
      const video = document.createElement('video')
      video.controls = video.playsInline = video.muted = video.loop = true
      video.preload = 'none'
      video.setAttribute('aria-label',tasks[index]+' · '+active.textContent)
      video.onmouseenter = ()=>video.play().catch(()=>{})
      video.onmouseleave = ()=>video.pause()
      video.onerror = ()=>{
        playback.unobserve(video)
        video.replaceWith(placeholder)
      }
      video.src = 'videos/'+file
      placeholder.replaceWith(video)
      playback.observe(video)
    })
  }
  for (const button of buttons) button.onclick = ()=>{
    if (active!==button) showEnvironment(button)
  }
  showEnvironment(active)
  const galleryObserver = new IntersectionObserver(async entries=>{
    if (!entries.some(entry=>entry.isIntersecting)) return
    galleryObserver.disconnect()
    files = await availableVideos().catch(()=>new Set())
    if (files.size) showEnvironment(active)
  },{rootMargin:'200px'})
  galleryObserver.observe(byId('grid'))
}
