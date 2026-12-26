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

test('Each detail request uses the selected row even for identical summaries. No package handoff or preselection', () => {
  assert.deepEqual({...first,id:selected.id},selected)
  assert.notEqual(first.id,selected.id)
  assert.ok(!rows.some(n => n.initialField === 'id'))
  assert.equal(page.state.id,undefined)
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

test('Creating requires the current draft review. Only the explicit separate action opts into a matching name', () => {
  const sheet = page.layout.find(n => n.type === 'sheet')
  const fields = nodes(sheet.children)
  assert.ok(fields.some(n => n.id === 'name' && n.required))
  assert.ok(!controls.some(n => ['review','separate'].includes(n.id)))
  assert.deepEqual(fields.filter(n => n.type === 'button').map(n => n.action),['duplicates','create','separate'])
  assert.deepEqual(fields.find(n => n.action === 'duplicates' && n.type === 'result').fields,['name','organization'])
  for (const {input,output} of cases('duplicates')) {
    const {resource:book,...draft} = input
    assert.equal(book,resource)
    assert.deepEqual(request(actions.duplicates,draft),input)
    const operation = output.hasDuplicates ? actions.separate : actions.create
    assert.equal(operation.input.review,'$result.review')
    assert.throws(() => request(operation,draft),/Unresolved/)
    const submitted = request(operation,draft,null,output)
    const approved = cases('create').find(c => c.input.review === output.review)
    assert.deepEqual(submitted,approved.input)
    assert.deepEqual({...submitted,separate:!submitted.separate},
      request(output.hasDuplicates ? actions.create : actions.separate,draft,null,output))
  }
})

test('Read-only rows hide all edits. Every update pins one observed row, field and original value', () => {
  const gate = rows.find(n => n.initialField === 'writable')
  assert.equal(gate.type,'toggle')
  assert.equal(page.state[gate.visibleWhen],false)
  assert.equal(page.state[gate.id],false)
  assert.equal(locked[gate.initialField],false)
  assert.equal(selected[gate.initialField],true)
  const editor = rows.find(n => n.visibleWhen === gate.id)
  const changes = nodes(editor.children)
  assert.deepEqual(changes.filter(n => n.type === 'button').map(n => n.action),['rename','reorganize','change'])
  assert.ok(changes.some(n => n.id === 'index' && n.required && n.integer))
  assert.deepEqual(changes.find(n => n.id === 'mode').options,['phone','email'])
  assert.equal(page.state.index,undefined)
  assert.ok(!controls.some(n => n.id === gate.visibleWhen))
  assert.deepEqual([...new Set(page.actions.map(a => a.operation))].sort(),
    ['create','duplicates','emails','phones','update'])
  for (const {input} of cases('update')) {
    const {index,field,previous,value} = input
    const action = actions[{name:'rename',organization:'reorganize'}[field] ?? 'change']
    assert.equal(action.operation,'update')
    assert.equal(action.input.id,'$row.id')
    assert.equal(action.input.selectedName,'$row.name')
    let edits
    if (['name','organization'].includes(field)) {
      assert.equal(action.input.previous,'$row.' + field)
      edits = field === 'name' ? {newName:value} : {newOrganization:value}
    } else {
      if (index === 0) assert.equal(previous,'')
      else assert.equal(previous,cases(field + 's')[0].output.items[index-1].value)
      edits = {mode:field,index,previous,value}
    }
    assert.deepEqual(request(action,edits,selected),input)
    assert.throws(() => request(action,edits),/Unresolved/)
  }
  for (const action of page.actions.filter(a => ['update','create'].includes(a.operation))) {
    const results = controls.filter(n => n.type === 'result' && n.action === action.id)
    assert.deepEqual(results.map(n => n.fields),[['verified']])
  }
})

test('Opening a field editor never asks for the other fields or sends their drafts', () => {
  for (const [id,action,expected] of [
    ['editName','rename',['newName']],
    ['editOrganization','reorganize',['newOrganization']],
    ['editValue','change',['index','mode','previous','value']]
  ]) {
    const section = rows.find(n => n.visibleWhen === id)
    assert.equal(page.state[id],false)
    assert.ok(rows.some(n => n.type === 'toggle' && n.id === id))
    assert.deepEqual(section.children.filter(n => n.id).map(n => n.id).sort(),expected)
    assert.deepEqual(section.children.filter(n => n.action).map(n => n.action),[action])
    const stateFields = Object.values(actions[action].input)
      .filter(v => typeof v === 'string' && v.startsWith('$state.') && v !== '$state.resource')
    assert.deepEqual(stateFields.sort(),expected.map(key => '$state.' + key))
  }
})
