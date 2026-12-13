import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {regions} from '../src/regions.js'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8')
const json = path => JSON.parse(read(path))

function checkGraph(file, tasks, edges, contexts) {
  const graph = json('fluffy-dag/' + file)
  const nodes = new Map(graph.nodes.map(node => [node.id, node]))
  assert.equal(graph.version, 2)
  assert.equal(nodes.size, graph.nodes.length)
  assert.equal(nodes.size, tasks + contexts + 1)
  const kind = name => graph.nodes.filter(node => node.kind === name)
  assert.equal(kind('task').length, tasks)
  assert.ok(kind('task').every(node => node.status === 'done'))
  assert.equal(kind('note').length, 1)
  assert.equal(kind('context').length, contexts)
  assert.equal(graph.edges.length, edges)
  const parents = new Map(graph.nodes.map(node => [node.id, new Set()]))
  for (const {source, target} of graph.edges) {
    assert.ok(nodes.has(source) && nodes.has(target), source + ' / ' + target)
    assert.ok(!parents.get(target).has(source))
    parents.get(target).add(source)
  }
  const visited = new Set()
  const path = new Set()
  function visit(id) {
    if (visited.has(id)) return
    assert.ok(!path.has(id), 'cycle at ' + id)
    path.add(id)
    for (const parent of parents.get(id)) visit(parent)
    path.delete(id)
    visited.add(id)
  }
  for (const id of nodes.keys()) visit(id)
  return {graph, nodes, parents, tasks: kind('task')}
}

function verifyReview() {
  const initial = checkGraph('before-review.dag.json', 29, 25, 1)
  const final = checkGraph('mangwon.dag.json', 42, 38, 2)
  assert.deepEqual(json('fluffy-dag/mangwon.dag.yaml'), final.graph)
  assert.notEqual(initial.graph.documentId, final.graph.documentId)
  for (const [id, node] of initial.nodes) assert.equal(final.nodes.get(id).kind, node.kind)
  for (const {source, target} of initial.graph.edges) assert.ok(final.parents.get(target).has(source))

  const events = read('fluffy-dag/review.jsonl').trim().split('\n').map(line => JSON.parse(line))
  const state = Object.fromEntries(initial.tasks.map(node => [node.id, 'todo']))
  const titles = read('../REVIEW.md').split('\n').filter(line => /^\| \d+ \|/.test(line))
    .map(line => line.split('|')[2].trim())
  assert.equal(titles.length, initial.tasks.length)
  assert.equal(events.length, 1 + 2 * titles.length)
  assert.deepEqual(events[0].slice(1), ['reset', state])
  for (let i = 1; i < events.length; i++) {
    const [time, action, snapshot] = events[i]
    assert.ok(time > events[i - 1][0])
    const [id, status] = action.split(' ')
    assert.equal(initial.nodes.get(id).title, titles[Math.floor((i - 1) / 2)])
    if (i % 2) {
      assert.equal(status, 'doing')
      assert.equal(state[id], 'todo')
      for (const parent of initial.parents.get(id)) {
        if (initial.nodes.get(parent).kind === 'task') assert.equal(state[parent], 'done', parent)
      }
    } else {
      assert.equal(status, 'done')
      assert.equal(state[id], 'doing')
    }
    state[id] = status
    assert.deepEqual(state, snapshot, time)
  }
  assert.ok(Object.values(state).every(status => status === 'done'))
  console.log('FluffyDAG OK · 29 → 42 tasks, 25 → 38 edges, 59 review events')
}

function verifyAtlas() {
  let edges = 0, endpoints = 0, buildings = 0, heights = 0
  const groups = Array.from({length: 13}, () => [])
  for (const {id, x, z} of regions) groups[Math.max(Math.abs(x), Math.abs(z)) / 2000].push(id)
  assert.equal(regions.length, 304)
  assert.equal(new Set(regions.map(r => r.id)).size, 304)
  for (const [r, ids] of groups.entries()) {
    const counts = r ? json('evidence/buildings/results' + r + '.json') : {}
    const audit = r ? json('evidence/edges/audit' + r + '.json') : null
    if (r === 1) delete counts.gangnam
    if (audit) {
      assert.deepEqual(Object.keys(counts).sort(), [...ids].sort())
      assert.equal(audit.radius, r)
      assert.deepEqual(audit.errors, [])
      assert.deepEqual(audit.rows.slice(0, -1).map(row => row[0]).sort(), [...ids].sort())
      edges += audit.count
      endpoints += audit.matched
    }
    const cols = 1 + Math.min(r, 6) + r
    const rows = 1 + Math.min(r, 8) + Math.min(r, 7)
    assert.equal(edges, 2 * cols * rows - cols - rows)
    const total = {cols, rows, seams: edges, buildings: 0, heights: 0, trees: 0, noTrees: 0,
      roads: 0, guides: 0, osm: 0, overture: 0}
    const regional = r >= 4 ? json('evidence/regional/ring' + r + '.json') : null
    if (regional) assert.deepEqual(Object.keys(regional.blocks).sort(), [...ids].sort())
    for (const id of ids) {
      const tile = json('../public/' + (id === 'c' ? 'map' : 'tiles/' + id) + '.json')
      const all = tile.buildings.length
      const register = tile.buildings.filter(b => b[3]).length
      const unknown = tile.buildings.filter(b => !b[1] && !b[3]).length
      if (r) {
        const stats = counts[id]
        assert.deepEqual([stats.all, stats.register ?? 0, stats.floors ?? 0, stats.unknown ?? 0],
          [all, register, all - register - unknown, unknown], id)
        assert.equal(audit.rows.find(row => row[0] === id)[1], tile.roads.length, id)
      }
      total.buildings += all
      total.heights += register
      if (r < 4) continue
      const local = regional.blocks[id]
      assert.equal(local.trees, tile.street.length, id)
      assert.equal(local.limits, Object.keys(tile.canopy).length, id)
      assert.equal(local.fallback, tile.flow.fallback, id)
      total.trees += tile.street.length
      total.noTrees += Number(!tile.street.length)
      total.roads += tile.roads.length
      total.guides += tile.guide.length
      const origins = Object.values(tile.origins)
      total.osm += origins.filter(s => s === 'OSM').length
      total.overture += origins.filter(s => s === 'Overture').length
    }
    buildings += total.buildings
    heights += total.heights
    if (r >= 4) {
      const historical = json('evidence/releases/summary' + r + '.json')
      // 0c31227 removed two ambiguous landmarks in x4z5.
      if (r === 5) historical.guides -= 2
      // f202cca added four register heights in Dogok after the ring 7 release.
      if (r === 7) historical.heights += 4
      assert.deepEqual(historical, total, 'release ' + r)
      assert.ok(read('evidence/routes/browser' + r + '.log').trim().endsWith(cols * rows + ' regions OK'))
    }
  }
  assert.deepEqual([edges, endpoints, buildings, heights], [573, 14564, 716468, 258337])
  console.log('Atlas OK · 304 tiles, 573 edges, 14,564 recorded endpoint pairs, 716,468 building parts')
}

verifyReview()
verifyAtlas()
