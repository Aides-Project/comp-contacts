import {test} from 'node:test'
import assert from 'node:assert/strict'
import manifest from '../component/component.json' with {type:'json'}
import connector from '../component/connectors/carddav.json' with {type:'json'}
import cases from './fixtures/carddav.json' with {type:'json'}
import {project} from './tools.mjs'

test('One independently bound book with no delete, export, send or generic network operation', t => {
  assert.equal(manifest.id,'contacts')
  assert.equal(manifest.version,'1.2.0')
  assert.deepEqual(connector.connections,[{id:'carddav',origin:'https://carddav.invalid'}])
  assert.deepEqual(connector.resources,[{id:'book',type:'resource'}])
  const callers = {lookup:'agent',status:'widget',refresh:'automation'}
  const actions = {refresh:'refresh',create:'create',update:'update'}
  assert.deepEqual(connector.operations.map(op=>op.id).sort(),
    ['create','duplicates','emails','lookup','phones','refresh','search','status','update'])
  for (const op of connector.operations) {
    assert.equal(op.connection,'carddav')
    assert.deepEqual(op.resources,['book'])
    assert.deepEqual(op.availability,[callers[op.id] ?? 'view'])
    assert.deepEqual(op.execution,{adapter:'host',version:1,profile:{id:'carddav'},
      capability:op.id==='refresh'?'sync':'service',action:actions[op.id]??'read'})
    assert.deepEqual(op.effects,[['create','update'].includes(op.id)?op.id:'read','outbound'])
    assert.equal(op.input.additionalProperties,false)
    assert.equal(op.output.additionalProperties,false)
  }
  const {run}=project(t,new URL('../component/',import.meta.url))
  assert.equal(run(['test','component',new URL('fixtures/carddav.json',import.meta.url).pathname]).cases,cases.length)
})

test('The agent gets names and organizations only. The widget sees timestamp and stale flag only', () => {
  const operations=Object.fromEntries(connector.operations.map(op=>[op.id,op]))
  for (const [id,keys] of Object.entries({lookup:['name','organization'],status:['time','stale'],
      search:['id','name','organization','writable'],duplicates:['name','organization']})) {
    const row=operations[id].output.properties.items.items
    assert.deepEqual(Object.keys(row.properties),keys)
    assert.equal(row.additionalProperties,false)
  }
  assert.deepEqual(operations.create.input.required,['name','organization','phone','email','review','separate'])
  assert.deepEqual(operations.update.input.required,['id','selectedName','field','index','previous','value'])
  for (const id of ['create','update']) {
    assert.deepEqual(operations[id].output.properties,{verified:{type:'boolean',enum:[true]}})
  }
})
