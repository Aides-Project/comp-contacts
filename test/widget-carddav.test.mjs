import assert from 'node:assert/strict'
import {test} from 'node:test'
import {project} from './tools.mjs'
import card from '../component/connector/carddav.json' with {type:'json'}
import mac from '../component/connector/contacts.json' with {type:'json'}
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
