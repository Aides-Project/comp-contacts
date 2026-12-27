import assert from 'node:assert/strict'
import { test } from 'node:test'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { project } from './tools.mjs'
import manifest from '../component/component.json' with {type:'json'}
import page from '../component/views/contacts.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}
import fixtures from './fixtures/contracts.json' with {type:'json'}

const runtime = new URL('../component/', import.meta.url)
const actions = Object.fromEntries(page.actions.map(a => [a.id,a]))
const state = (...keys) => Object.fromEntries(keys.map(k => [k,'$state.' + k]))
const names = state('givenName','familyName','organization')
const draft = {...names,...state('phone','email')}

test('The View never reads on open and keeps all record handles transient', () => {
  assert.equal(page.presentationVersion, 4)
  assert.deepEqual(manifest.views, [
    {id:'contacts',name:'Contacts',entry:'views/contacts.json',requires:['connector:contacts']},
    {id:'carddav',name:'Nextcloud Contacts',entry:'views/carddav.json',requires:['connector:carddav']}
  ])
  assert.deepEqual(page.dataSources, [])
  assert.equal(page.configuration, undefined)
  assert.equal(page.refresh, undefined)
  assert.equal(page.layout[0].type, 'binding')
  assert.deepEqual(page.actions.map(({id,operation}) => [id,operation]), [
    ['search','search'], ['get','get'], ['duplicates','duplicates'], ['create','create'],
    ['separate','create'], ['rename','update'], ['append','update'], ['replace','update']
  ])
  const controls = []
  function visit(nodes) {
    for (const node of nodes) {
      controls.push(node)
      visit(node.children ?? [])
    }
  }
  visit(page.layout)
  for (const key of ['id','entry','revision','previous','selectedName','field']) {
    assert.equal(page.state[key], '')
    assert.ok(controls.every(c => c.id !== key))
  }
  for (const node of controls) {
    assert.equal(node.reference, undefined)
    assert.equal(node.documents, undefined)
    if (node.type === 'result') assert.ok(node.fields.every(k => ['name','organization','verified'].includes(k)))
  }
})

test('Each matching name, requested field and address must be selected explicitly', () => {
  const list = fixtures.find(c => c.operation === 'search').output
  const [a,b] = list.items
  assert.equal(a.name, b.name)
  assert.notEqual(a.id, b.id)
  assert.deepEqual(actions.search.input, state('query','offset'))
  assert.deepEqual(actions.get.input, state('id','field','offset'))
  const details = fixtures.find(c => c.operation === 'get').output
  assert.equal(details.contact.id,b.id)
  const [first,second] = details.items
  assert.notEqual(first.id,second.id)
  const replacement = fixtures.find(c => c.operation === 'update').input
  assert.equal(replacement.entry,second.id)
  assert.equal(replacement.previous,second.value)
  assert.equal(replacement.revision,details.revision)
  const base = state('id','selectedName','revision')
  assert.deepEqual(actions.rename.input,{...base,...names,field:'name'})
  assert.deepEqual(actions.append.input,{...base,...state('field','value')})
  assert.deepEqual(actions.replace.input,{...actions.append.input,...state('entry','previous')})
})

test('Both create actions use the current duplicate review and only one opts into a separate record', () => {
  assert.deepEqual(actions.duplicates.input,{...draft,...state('offset')})
  assert.equal(page.state.separate,false)
  assert.deepEqual(actions.create.input,{...draft,review:'$result.review',separate:'$state.separate'})
  assert.deepEqual(actions.separate.input,{...draft,review:'$result.review',separate:true})
  assert.equal(page.state.review,undefined)
})

test('The host can re-read one address page for handoff. The package has no send, invite or export action', () => {
  const details = fixtures.find(c => c.operation === 'get').output
  assert.equal(details.field,'email')
  const keys = Object.keys(actions.get.input).sort()
  assert.deepEqual(keys,['field','id','offset'])
  assert.ok(!keys.some(key => ['email','phone','value','entry','previous'].includes(key)))
  assert.deepEqual(manifest.connectors.map(c => c.id), ['contacts','carddav'])
  assert.deepEqual([...new Set(page.actions.map(a => a.operation))].sort(), ['create','duplicates','get','search','update'])
  assert.equal(page.navigation,undefined)
  for (const entry of [...manifest.widgets ?? [], ...manifest.skills ?? []]) {
    assert.deepEqual(entry.requires, ['connector:carddav'])
  }
})

test('The verified bilingual ZIP contains only declarations and supports a partial third language', t => {
  const {dir,run} = project(t,runtime)
  const info = run(['inspect'])
  assert.deepEqual(info.hostRequirements,{apple:1,chatSummary:1,service:1,sync:1,ecosystemServices:2,serviceGroups:1,widgetPresentation:1})
  assert.deepEqual(info.chatPages,['views/contacts.json'])
  assert.deepEqual(run(['validate']).files.sort(),[
    'component.json','connectors/carddav.json','connectors/contacts.json','locales/en.json','locales/zh-Hans.json',
    'skills/carddav/SKILL.md','views/carddav.json','views/contacts.json','widgets/cardstatus.json'
  ])
  assert.equal(en['component.name'],manifest.name)
  assert.equal(en['component.description'],manifest.description)
  assert.deepEqual(Object.keys(en).sort(),Object.keys(zh).sort())
  const {locales} = run(['locales'])
  for (const tag of ['en','zh-Hans']) assert.deepEqual(locales.coverage[tag].missing,[])
  // The native panel uses the ui.* projection for selection, paging and review.
  const native = ['back','cancel','conflict','newValue','next','noValues','previous','refresh','review','select']
  const nativeKeys = native.map(key => 'ui.contacts.'+key)
  assert.ok(nativeKeys.every(key => en[key] && zh[key]))
  assert.ok(locales.unused.every(key => nativeKeys.includes(key) || key === 'connector.carddav.resourceHint'))
  const zip = join('dist',run(['package']).filename)
  const verified = run(['verify',zip,zip+'.sha256'])
  assert.deepEqual(verified.locales,locales)
  writeFileSync(join(dir,'component/locales/fr.json'),JSON.stringify({'view.contacts.name':'Répertoire'}))
  const coverage = run(['locales']).locales.coverage.fr
  assert.equal(coverage.translated,1)
  assert.ok(coverage.missing.includes('ui.contacts.query'))
  writeFileSync(join(dir,'component/locales/en.json'),JSON.stringify({...en,'ui.contacts.separate':undefined}))
  assert.equal(run(['validate'],1).code,'localization')
})
