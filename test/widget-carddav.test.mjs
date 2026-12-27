import assert from 'node:assert/strict'
import {test} from 'node:test'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import manifest from '../component/component.json' with {type:'json'}
import contacts from '../component/views/contacts.json' with {type:'json'}
import widget from '../component/widgets/cardstatus.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}
import {project} from './tools.mjs'
import card from '../component/connectors/carddav.json' with {type:'json'}
import mac from '../component/connectors/contacts.json' with {type:'json'}
import fixtures from './fixtures/widget-carddav.json' with {type:'json'}

const runtime = new URL('../component/', import.meta.url)
const accepted = fixtures.filter(c => c.expect === 'accept')

test('Widget receives at most one timestamp and a Boolean, with no counts or contact data', t => {
  const {run} = project(t, runtime)
  assert.equal(run(['test','component',new URL('fixtures/widget-carddav.json', import.meta.url).pathname]).cases,
    fixtures.length)
  assert.deepEqual(accepted.map(c => c.output.items.map(row => row.stale)), [[false],[true],[]])
  for (const row of accepted.flatMap(c => c.output.items)) {
    assert.deepEqual(Object.keys(row).sort(), ['stale','time'])
    assert.equal(new Date(row.time).toISOString().replace('.000Z','Z'), row.time)
  }
})

test('Widget cannot invoke a Mac operation, CardDAV contact access, or a sync', () => {
  const exposed = connector => connector.operations.filter(op => op.availability.includes('widget'))
  assert.deepEqual(exposed(mac), [])
  assert.deepEqual(exposed(card).map(op => op.id), ['status'])
  const [status] = exposed(card)
  assert.deepEqual(status.availability, ['widget'])
  assert.deepEqual(status.resources, ['book'])
  assert.deepEqual(status.effects, ['read','outbound'])
  assert.equal(status.connection, 'carddav')
  assert.deepEqual(status.execution, {adapter:'host',version:1,profile:{id:'carddav'},capability:'service',action:'read'})
  assert.deepEqual(Object.keys(status.input.properties), ['resource'])
  const {items} = status.output.properties
  assert.equal(items.maxItems, 1)
  assert.deepEqual(items.items.required.toSorted(), ['stale','time'])
  assert.equal(items.items.additionalProperties, false)
})

test('One selected CardDAV book leads only to its own View. Mac Contacts still requires a manual search', () => {
  const entry = manifest.widgets.find(w => w.id === 'cardstatus')
  assert.deepEqual(entry, {id:'cardstatus',name:en['widget.cardstatus.name'],
    entry:'widgets/cardstatus.json',requires:['connector:carddav']})
  assert.equal(widget.target, 'carddav')
  assert.deepEqual(manifest.views.find(v => v.id === widget.target).requires, entry.requires)
  assert.deepEqual(manifest.views.find(v => v.id === 'contacts').requires, ['connector:contacts'])
  assert.deepEqual(contacts.dataSources, [])
  assert.ok(contacts.actions.some(a => a.operation === 'search'))
  assert.deepEqual(widget.configuration, {type:'object',properties:{
    resource:{type:'string',format:'resource',title:'@l10n:cardstatus.book'}
  },required:['resource'],additionalProperties:false})
  assert.deepEqual(widget.dataSources, [{id:'status',name:'@l10n:cardstatus.check',operation:'status',
    input:{resource:'$state.resource'}}])
  for (const key of ['state','actions','refresh','chat','editor','navigation']) {
    assert.equal(widget[key], undefined)
  }
})

test('Only the last local sync time and stale flag are displayed, with no row on an empty receipt', () => {
  assert.equal(widget.presentationVersion, 4)
  assert.deepEqual(widget.layout, [{type:'list',source:'status',fields:['time','stale'],columns:{
    time:{label:'@l10n:cardstatus.time',format:'dateTime',timeZone:'local'},
    stale:{label:'@l10n:cardstatus.stale'}
  }}])
  const [list] = widget.layout
  assert.deepEqual(accepted.map(c => c.output.items.map(row => list.fields.map(k => row[k]))),
    [[['2026-12-23T11:24:00Z',false]],[['2026-12-23T11:24:00Z',true]],[]])
  for (const key of ['title','accessibility','errorState','emptyState']) assert.match(widget[key], /^@l10n:/)
  for (const [,key] of JSON.stringify(widget).matchAll(/@l10n:([\w.]+)/g)) {
    assert.ok(en[key]?.trim(), key)
    assert.match(zh[key], /\p{Script=Han}/u, key)
  }
})

test('Gallery previews show one synthetic sync result in three sizes without reading a book', () => {
  assert.equal(widget.size, 'medium')
  const {version,variants,sample} = widget.widgetPresentation
  assert.equal(version,1)
  assert.deepEqual(variants,{small:{maxRows:1},medium:{maxRows:3},large:{maxRows:6}})
  const [{columns}] = widget.layout
  assert.deepEqual(sample.rows, [
    {title:columns.time.label,value:'@l10n:cardstatus.sample.time'},
    {title:columns.stale.label,value:'@l10n:cardstatus.sample.stale'}
  ])
  for (const [locale,time,stale] of [[en,'Today 09:40','No'],[zh,'今天 09:40','否']]) {
    for (const [size,{maxRows}] of Object.entries(variants)) {
      const values = sample.rows.slice(0,maxRows).map(row => locale[row.value.slice('@l10n:'.length)])
      assert.deepEqual(values,size === 'small' ? [time] : [time,stale])
    }
  }
})

test('Compiler rejects attempts to refresh, look up a person, or expose extra fields', t => {
  const {dir,run} = project(t,runtime)
  const path = join(dir,'component/widgets/cardstatus.json')
  for (const change of [
    w => w.dataSources[0].operation = 'refresh',
    w => w.dataSources[0].operation = 'lookup',
    w => w.dataSources[0].input.query = 'private',
    w => w.layout[0].fields.push('name'),
    w => w.layout[0].fields.push('phone'),
    w => w.layout[0].fields.push('email'),
    w => w.layout[0].fields.push('count'),
    w => w.widgetPresentation.sample.rows[0].operation = 'refresh',
    w => delete w.widgetPresentation.variants.small
  ]) {
    const copy = structuredClone(widget)
    change(copy)
    writeFileSync(path, JSON.stringify(copy))
    assert.match(run(['package'],1).field, /^widgets\/cardstatus\.json#\//)
  }
})

test('Preview values cannot read the configured address book', t => {
  const {dir,run} = project(t,runtime)
  const copy = structuredClone(widget)
  copy.widgetPresentation.sample.rows[0].value = '$state.resource'
  writeFileSync(join(dir,'component/widgets/cardstatus.json'),JSON.stringify(copy))
  assert.equal(run(['package'],1).field,'widgets/cardstatus.json/widgetPresentation/sample/rows/0/value')
})
