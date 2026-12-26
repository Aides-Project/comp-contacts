import assert from 'node:assert/strict'
import {test} from 'node:test'
import manifest from '../component/component.json' with {type:'json'}
import page from '../component/views/carddav.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}
import fixtures from './fixtures/view-carddav.json' with {type:'json'}
import {project} from './tools.mjs'

const nodes = list => list.flatMap(node => [node, ...nodes(node.children ?? [])])
const controls = nodes(page.layout)
const table = controls.find(n => n.type === 'table' && n.source === 'search')
const rows = nodes(table.children)
const actions = Object.fromEntries(page.actions.map(action => [action.id,action]))
const cases = operation => fixtures.filter(f => f.operation === operation && f.expect === 'accept')
const [empty,matches] = cases('search')
const [first,selected,locked] = matches.output.items
const resource = matches.input.resource

// Resolve just one reference, as the native page does. A returned string
// cannot become a second expression or select a different contact.
function request(action, fields, row, result) {
  const context = {$state:{...page.state,resource,...fields},$row:row,$result:result}
  return Object.fromEntries(Object.entries(action.input).map(([key,value]) => {
    if (typeof value !== 'string' || !value.startsWith('$')) return [key,value]
    const [source,name] = value.split('.')
    assert.ok(context[source]?.[name] != null, 'Unresolved ' + value)
    return [key,context[source][name]]
  }))
}

test('One selected book, blank initial search and explicit paging without sending matches to chat', () => {
  const view = manifest.views.find(v => v.id === 'carddav')
  assert.deepEqual(view.requires,['connector:carddav'])
  assert.equal(view.entry,'views/carddav.json')
  assert.equal(page.presentationVersion,4)
  assert.equal(page.configuration.additionalProperties,false)
  assert.deepEqual(Object.keys(page.configuration.properties),['resource'])
  assert.deepEqual(page.configuration.required,['resource'])
  assert.equal(page.configuration.properties.resource.format,'resource')
  assert.ok(controls.some(c => c.type === 'binding' && c.id === 'resource'))
  assert.equal(page.refresh,undefined)
  assert.equal(page.chat,undefined)
  assert.ok(controls.every(c => !c.reference && !c.documents && !c.target))
  const [search] = page.dataSources
  assert.equal(page.dataSources.length,1)
  assert.equal(search.operation,'search')
  assert.deepEqual(request(search),empty.input)
  assert.deepEqual(request(search,{query:'River',offset:8}),matches.input)
  assert.ok(controls.some(n => n.type === 'search' && n.id === 'query' && !n.action))
  assert.ok(controls.some(n => n.type === 'number' && n.id === 'offset' && n.integer))
  assert.ok(controls.some(n => n.source === 'search' && n.fields[0] === 'next'))
  assert.deepEqual(table.fields,['name','organization','writable'])
})

test('A row switch invalidates details even when both summaries match. No package handoff or preselection', () => {
  assert.deepEqual({...first,id:selected.id},selected)
  assert.notEqual(first.id,selected.id)
  const selection = rows.find(n => n.initialField === 'id')
  assert.equal(page.state[selection.visibleWhen],false)
  assert.ok(!controls.some(n => n.id === selection.visibleWhen))
  assert.ok(!page.actions.some(a => Object.values(a.input).includes('$state.' + selection.id)))
  for (const key of ['phones','emails']) {
    const action = actions[key]
    assert.equal(action.operation,key)
    assert.deepEqual(action.input,{resource:'$state.resource',id:'$row.id'})
    assert.throws(() => request(action,{}),/Unresolved/)
    assert.deepEqual(request(action,{},selected),cases(key)[0].input)
    assert.equal(request(action,{},first).id,first.id)
    assert.deepEqual(cases(key)[0].output.items.map(i => i.index),[1,2])
    assert.equal(rows.filter(n => n.type === 'button' && n.action === key).length,1)
    const result = rows.find(n => n.type === 'result' && n.action === key)
    assert.equal(result.itemsKey,'items')
    assert.deepEqual(result.fields,['index','label','value'])
  }
  assert.deepEqual(request(actions.emails,{},locked),cases('emails')[1].input)
})

test('All page strings have English and Simplified Chinese copy. Check actual CLI input and output contracts', t => {
  for (const [,key] of JSON.stringify(page).matchAll(/@l10n:([\w.]+)/g)) {
    assert.ok(en[key]?.trim() && zh[key]?.trim(), key)
    assert.match(zh[key],/\p{Script=Han}/u)
  }
  assert.equal(manifest.views.find(v => v.id === 'carddav').name,en['view.carddav.name'])
  const {run} = project(t,new URL('../component/',import.meta.url))
  assert.equal(run(['test','component',new URL('fixtures/view-carddav.json',import.meta.url).pathname]).cases,fixtures.length)
})
