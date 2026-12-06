// Genera diagramas A PARTIR DEL CODIGO REAL: los JSON exportados de n8n y el
// .gitlab-ci.yml del pipeline.
//
//   npm run gen:diagrams
//
// Lee los exports reales (cierre_rampa_workflow.json y trivia_telegram.json),
// agrupa cada nodo en una etapa segun reglas por nombre y calcula las
// conexiones entre etapas a partir de `connections`. Falla si algun nodo
// queda sin etapa, para que el diagrama nunca omita ni invente nodos.
// Escribe src/diagrams/generated/*.json (se versionan: el build de Docker del
// portafolio no tiene acceso a las otras carpetas del repo).
//
// No copia ningun valor de los nodos: solo nombre, tipo y conexiones.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const repo = resolve(here, '..', '..', '..', 'Proyectos')
const out = resolve(here, '..', 'src', 'diagrams', 'generated')
mkdirSync(out, { recursive: true })

const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

const TYPE_LABEL = {
  manualTrigger: 'manual', scheduleTrigger: 'cron', telegramTrigger: 'trigger',
  code: 'code', if: 'if', switch: 'switch', set: 'set', merge: 'merge',
  httpRequest: 'http', telegram: 'telegram', trello: 'trello', emailSend: 'email',
  itemLists: 'lists', noOp: 'noop',
}

/**
 * def = { file, id, layers: [[stageId...], ...], stages: { id: {title, sub, kind, match: [regex...]} } }
 */
function build(def) {
  const wf = JSON.parse(readFileSync(resolve(repo, def.file), 'utf8'))
  const stageOf = new Map()
  const items = Object.fromEntries(Object.keys(def.stages).map((k) => [k, []]))

  for (const n of wf.nodes) {
    const hits = Object.entries(def.stages).filter(([, s]) => s.match.some((re) => re.test(norm(n.name))))
    if (hits.length !== 1) {
      throw new Error(`[${def.id}] nodo "${n.name}" cae en ${hits.length} etapas (debe ser exactamente 1)`)
    }
    const [stageId] = hits[0]
    stageOf.set(n.name, stageId)
    items[stageId].push({ name: n.name, type: TYPE_LABEL[n.type.split('.').pop()] ?? n.type.split('.').pop() })
  }

  // Conexiones entre etapas, contadas desde `connections` del export.
  const counts = new Map()
  for (const [src, byKind] of Object.entries(wf.connections)) {
    for (const outputs of Object.values(byKind)) {
      for (const targets of outputs) {
        for (const t of targets ?? []) {
          const a = stageOf.get(src), b = stageOf.get(t.node)
          if (!a || !b || a === b) continue
          counts.set(`${a}>${b}`, (counts.get(`${a}>${b}`) ?? 0) + 1)
        }
      }
    }
  }

  const layers = def.layers.map((ids, i) => ({
    id: `L${i}`,
    nodes: ids.map((id) => ({
      id,
      title: def.stages[id].title,
      sub: def.stages[id].sub,
      kind: def.stages[id].kind,
      items: items[id],
    })),
  }))
  const edges = [...counts.entries()].map(([k, n]) => {
    const [from, to] = k.split('>')
    return { from, to, label: n > 1 ? `${n} conexiones` : '1 conexión' }
  })

  const total = wf.nodes.length
  const connTotal = Object.values(wf.connections).reduce(
    (acc, byKind) => acc + Object.values(byKind).reduce((a, outs) => a + outs.reduce((x, t) => x + (t?.length ?? 0), 0), 0), 0)
  const result = {
    source: def.file.split('/').slice(-1)[0],
    workflowName: wf.name,
    nodeCount: total,
    connectionCount: connTotal,
    layers,
    edges,
  }
  writeFileSync(resolve(out, `${def.id}.json`), JSON.stringify(result, null, 2) + '\n')
  console.log(`${def.id}: ${total} nodos, ${connTotal} conexiones, ${edges.length} enlaces entre etapas`)
}

build({
  id: 'aeropuertos',
  file: 'Proyectos n8n/aeropuertos-cierre-rampa-n8n/cierre_rampa_workflow.json',
  layers: [['disparo'], ['datos'], ['riesgo', 'triage', 'notam'], ['acciones', 'reporte']],
  stages: {
    disparo: { title: 'Disparo y configuración', sub: 'cada 3 h o manual', kind: 'trigger',
      match: [/^disparador programado/, /^ingesta de reporte/, /^configuracion$/] },
    datos: { title: 'Datos con caché', sub: 'clima y vuelos', kind: 'external',
      match: [/refresco/, /^consultar /, /^esperar datos/, /^usar datos en cache/, /^normalizar datos/] },
    riesgo: { title: 'Riesgo meteorológico', sub: 'niveles 0 a 3', kind: 'service',
      match: [/^evaluar riesgo/, /^switch nivel de riesgo/] },
    triage: { title: 'Triage de vuelos', sub: 'vuelos activos y nuevo ETD', kind: 'service',
      match: [/^desarmar vuelos/, /^switch triage/, /^calcular nuevo etd/, /^vuelos en aproximacion/] },
    notam: { title: 'NOTAM con LLM local', sub: 'Ollama (pendiente)', kind: 'ai',
      match: [/^extraer notam/, /^combinar notam/, /^motor de decision/] },
    acciones: { title: 'Acciones inmediatas', sub: 'Telegram y Trello', kind: 'action',
      match: [/^notificar cierre/, /^crear ticket/, /^sin accion requerida/, /^alertar emergencia/, /^vuelo sin riesgo/] },
    reporte: { title: 'Reporte de incidente', sub: 'HTML → PDF (Gotenberg) → correo y Telegram', kind: 'action',
      match: [/^construir html/, /^generar pdf/, /^nombrar archivo/, /^enviar alerta a terminal/, /^enviar reporte pdf/] },
  },
})

build({
  id: 'trivia',
  file: 'Proyectos n8n/trivia-telegram-n8n/trivia_telegram.json',
  layers: [['in_jug', 'in_adm'], ['estado', 'comandos'], ['respuestas', 'resp_adm'], ['ranking'], ['envio']],
  stages: {
    in_jug: { title: 'Entrada de jugadores', sub: 'bot de jugadores', kind: 'trigger',
      match: [/^telegram trigger - recibir/, /^interpretar mensaje/, /^cargar preguntas/] },
    in_adm: { title: 'Entrada del admin', sub: 'bot del organizador', kind: 'trigger',
      match: [/^telegram trigger - admin/, /^interpretar comando admin/] },
    estado: { title: 'Estado de la partida', sub: 'inactivo · lobby · jugando', kind: 'service',
      match: [/esta jugando/, /esta en lobby/, /^en lobby/, /^juego no activo/] },
    comandos: { title: 'Comandos del admin', sub: '/iniciar /comenzar /detener /reiniciar /resetear', kind: 'service',
      match: [/es \/(iniciar|comenzar|detener|reiniciar|resetear)/, /^iniciar juego/, /^enviar pregunta 1/, /^confirmar inicio/, /^detener juego/, /^reiniciar juego/, /^resetear todo/, /^comando admin desconocido/] },
    respuestas: { title: 'Respuestas y avance', sub: 'evalúa y pasa de pregunta', kind: 'service',
      match: [/envio una respuesta/, /^mostrar pregunta/, /^evaluar y avanzar/, /completo todas/, /^mensaje final/, /^avanzo de pregunta/, /completaron todos/] },
    resp_adm: { title: 'Respuesta al admin', sub: 'confirmaciones', kind: 'action',
      match: [/^responder al admin/] },
    ranking: { title: 'Ranking final', sub: 'tabla de clasificación', kind: 'service',
      match: [/^armar tabla/, /^enviar tabla/] },
    envio: { title: 'Envío por Telegram', sub: 'a jugadores y al admin', kind: 'action',
      match: [/^preparar mensaje para el jugador/, /^responder al jugador/, /^notificar al admin/] },
  },
})

// ---------------------------------------------------------------------------
// Pipeline GitLab CI/CD: etapas en el orden de `stages:` y jobs de cada etapa
// (archivos incluidos en .gitlab/ci/). Las herramientas se detectan por las
// lineas de `script:`; no se copia ninguna variable, host ni IP del pipeline.
// ---------------------------------------------------------------------------
function buildPipeline() {
  const base = resolve(repo, 'DevOps (Gitlab CI-CD)', 'CD)')
  const main = readFileSync(resolve(base, '.gitlab-ci.yml'), 'utf8').replace(/\r/g, '')
  // `stages:` lleva un comentario en la misma linea; el bloque termina en la
  // primera linea que no esta indentada (otro comentario o `variables:`).
  const stageBlock = main.split(/^stages:[^\n]*\n/m)[1].split(/^\S/m)[0]
  const stages = [...stageBlock.matchAll(/^\s*-\s*([a-z-]+)/gm)].map((m) => m[1])

  const includes = [...main.matchAll(/local:\s*"([^"]+\/ci\/[^"]+)"/g)].map((m) => m[1])
  const TOOLS = [
    ['detect-secrets', /detect-secrets/], ['Pylint + Bandit', /pylint/], ['ESLint', /eslint/],
    ['Hadolint', /hadolint/], ['Checkov', /checkov/], ['docker build + push', /docker build/],
    ['Trivy', /trivy image/], ['docker compose (SSH)', /docker compose (pull|up)/], ['curl (health checks)', /curl .*(health|https?:|localhost)/],
  ]
  const jobsByStage = Object.fromEntries(stages.map((s) => [s, { jobs: [], tools: new Set() }]))
  for (const rel of includes) {
    const text = readFileSync(resolve(base, rel), 'utf8').replace(/\r/g, '')
    // un job = clave de primer nivel que no empieza con "." (los .templates se excluyen)
    const chunks = text.split(/^(?=[A-Za-z][\w:.-]*:\s*$)/m)
    for (const chunk of chunks) {
      const name = chunk.match(/^([A-Za-z][\w:.-]*):\s*$/m)?.[1]
      // Si el job hereda de un template (extends) la etapa no esta en el job: por convencion
      // del repo el nombre es `etapa:job`.
      const stage = chunk.match(/^\s+stage:\s*([a-z-]+)/m)?.[1] ?? name?.split(':')[0]
      if (!name || !stage || !jobsByStage[stage]) continue
      jobsByStage[stage].jobs.push(name)
      for (const [label, re] of TOOLS) if (re.test(chunk)) jobsByStage[stage].tools.add(label)
    }
  }
  const nodes = stages.map((s, i) => ({
    id: s,
    title: `${i + 1}. ${s}`,
    sub: [...jobsByStage[s].tools].join(' · ') || undefined,
    kind: s === 'deploy' || s === 'production-tests' ? 'action' : s === 'build' ? 'infra' : 'security',
    items: jobsByStage[s].jobs.map((j) => ({ name: j, type: 'job' })),
  }))
  const missing = nodes.filter((n) => n.items.length === 0).map((n) => n.id)
  if (missing.length) throw new Error(`[pipeline] etapas sin jobs: ${missing.join(', ')}`)
  const result = {
    source: '.gitlab-ci.yml + .gitlab/ci/*.yml',
    stageCount: stages.length,
    jobCount: nodes.reduce((a, n) => a + n.items.length, 0),
    stages: nodes,
  }
  writeFileSync(resolve(out, 'pipeline.json'), JSON.stringify(result, null, 2) + '\n')
  console.log(`pipeline: ${result.stageCount} etapas, ${result.jobCount} jobs`)
}
buildPipeline()
