import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import component from '../component/component.json' with {type:'json'}
import connector from '../component/connectors/contacts.json' with {type:'json'}
import cases from './fixtures/contracts.json' with {type:'json'}
import { cli, project } from './tools.mjs'

const runtime = new URL('../component/', import.meta.url)
const operations = Object.fromEntries(connector.operations.map(op => [op.id, op]))
const resource = [{id:'apple', type:'resource'}]

test('Contacts uses exactly the five typed Apple actions under one grant', () => {
  const matrix = JSON.parse(readFileSync(join(dirname(cli), '../specifications/v1/apple-routes.json')))
  const routes = matrix.filter(route => route.profile === 'apple.contacts')
  assert.equal(routes.length, 5)
  assert.equal(component.id, 'contacts')
  assert.equal(component.minAidesVersion, '0.8.6')
  assert.deepEqual(connector.resources, resource)
  assert.deepEqual(Object.keys(connector).sort(), ['operations','resources'])
  assert.deepEqual(Object.keys(operations).sort(), ['create','duplicates','get','search','update'])
  for (const {operation,action,effects,profile,callers} of routes) {
    const op = operations[operation]
    assert.deepEqual(op.execution, {adapter:'host',version:1,capability:'apple',profile:{id:profile},action})
    assert.deepEqual(op.resources, ['apple'])
    assert.deepEqual(op.effects, effects)
    assert.deepEqual(op.availability, ['view','agent'])
    assert.ok(op.availability.every(caller => callers.includes(caller)))
    assert.equal(op.input.additionalProperties, false)
    assert.equal(op.output.additionalProperties, false)
    assert.ok(op.keywords.some(label => /\p{Script=Han}/u.test(label)))
    for (const caller of ['view','agent','widget','script','automation']) {
      const expect = op.availability.includes(caller) ? 'accept' : 'deny'
      assert.ok(cases.some(c => c.operation === operation && c.caller === caller && c.expect === expect))
    }
  }
})

test('Lists and receipts cannot project phone numbers, email addresses or notes', () => {
  const row = operations.search.output.properties.items.items
  assert.equal(row.additionalProperties, false)
  assert.deepEqual(Object.keys(row.properties).sort(), ['familyName','givenName','id','name','organization'])
  assert.deepEqual(operations.duplicates.output.properties.items.items, row)
  for (const name of ['get','create','update']) assert.deepEqual(operations[name].output.properties.contact, row)
  const fields = operations.get.output.properties
  assert.deepEqual(fields.field.enum, ['name','phone','email'])
  assert.deepEqual(Object.keys(fields.items.items.properties), ['id','label','value'])
  assert.equal(fields.items.items.additionalProperties, false)
  for (const name of ['search','duplicates','get']) {
    assert.equal(operations[name].output.properties.items.maxItems, 50)
    assert.equal(operations[name].input.properties.limit.maximum, 50)
  }
  assert.deepEqual(operations.create.input.required, ['review'])
  assert.deepEqual(operations.update.input.required, ['id','selectedName','field','revision'])
  for (const name of ['create','update']) assert.deepEqual(operations[name].output.properties.verified.enum, [true])
})

test('Reject broader callers, device overrides, missing effects and old hosts at package time', t => {
  const {dir,run} = project(t, runtime)
  const path = join(dir, 'component', component.connectors[0].entry)
  for (const change of [
    ops => ops.search.availability.push('automation'),
    ops => ops.get.input.properties.targetDeviceID = {type:'string'},
    ops => ops.create.effects.pop(),
    ops => ops.update.execution.action = 'read',
    ops => ops.duplicates.input.additionalProperties = true
  ]) {
    const copy = structuredClone(connector)
    change(Object.fromEntries(copy.operations.map(op => [op.id, op])))
    writeFileSync(path, JSON.stringify(copy))
    assert.match(run(['package'], 1).field, /^connectors\/contacts.json#\/operations\//)
  }
  writeFileSync(path, JSON.stringify(connector))
  for (const minAidesVersion of ['0.8.0','0.8.1','0.8.2','0.8.3','0.8.4','0.8.5']) {
    writeFileSync(join(dir,'component/component.json'), JSON.stringify({...component, minAidesVersion}))
    assert.equal(run(['package'], 1).code, 'version')
  }
})
