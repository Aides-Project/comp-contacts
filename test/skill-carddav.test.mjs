import assert from 'node:assert/strict'
import {test} from 'node:test'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import connector from '../component/connector/carddav.json' with {type:'json'}
import fixtures from './fixtures/carddav.json' with {type:'json'}
import {project} from './tools.mjs'

const runtime = new URL('../component/', import.meta.url)
const lookup = fixtures.find(c => c.operation === 'lookup' && c.expect === 'accept')

const sample = {index:2,label:'work',value:'team@example.invalid'}

function exercise(t, cases) {
  const {dir,run} = project(t,runtime)
  const path = join(dir,'skill-cases.json')
  writeFileSync(path, JSON.stringify(cases))
  assert.equal(run(['test','component',path]).cases, cases.length)
}

test('The agent can request one page of matching names and organizations, including ambiguous and empty rows', t => {
  const agent = connector.operations.filter(op => op.availability.includes('agent'))
  assert.deepEqual(agent.map(op => op.id), ['lookup'])
  assert.equal(agent[0].execution.action, 'read')
  assert.deepEqual(agent[0].resources, ['book'])
  const page = (offset,items,next) => ({...lookup,input:{...lookup.input,offset},output:{items,next}})
  const items = Array.from({length:8}, (_,i) => ({name:'Alex', organization:i % 2 ? 'North' : 'South'}))
  const last = {name:'Alex',organization:''}
  const reject = c => ({...c,expect:'deny'})
  exercise(t, [
    page(0,items,8), page(8,[last],-1), page(248,[last],-1), page(0,[],-1),
    {...lookup,input:{query:'林',offset:0},output:{items:[{name:'林',organization:'北方'}],next:-1}},
    reject(page(0,[...items,last],8)), reject(page(249,[],-1)), reject(page(-1,[],-1)),
    reject(page(0,items,256)), reject(page(0,[], -2)), reject(page(0,[{name:'Alex'}],-1)),
    ...['','a'.repeat(129)].map(query => reject({...lookup,input:{query,offset:0}}))
  ])
})

test('Valid native details, draft review, edits and background requests stay unavailable to the agent', t => {
  const native = fixtures.filter(c => c.expect === 'accept' && c.operation !== 'lookup')
  assert.deepEqual(new Set(native.map(c => c.operation)),
    new Set(['search','phones','emails','duplicates','create','update','status','refresh']))
  const emails = native.find(c => c.operation === 'emails')
  const items = [{index:1,label:'home',value:'home@example.invalid'},sample]
  native.push({...emails,output:{...emails.output,items}})
  const reads = native.filter(c => ['phones','emails'].includes(c.operation))
  const attempts = native.map(c => ({...c,caller:'agent',expect:'deny'}))
  for (const read of reads) {
    attempts.push({...lookup,input:read.input,expect:'deny'})
    if (read.output.items.length) attempts.push({...lookup,output:{items:read.output.items,next:-1},expect:'deny'})
  }
  exercise(t,[...native, ...attempts])
})

test('Neither lookup inputs nor receipts can transport a private field, a target or a handoff grant', t => {
  const {input,output} = lookup
  const [row] = output.items
  const extras = {
    id:'record-one', email:sample.value, phone:'555-0100', notes:'private', writable:true,
    vCard:'private', url:'https://example.invalid', approval:'expired', target:'localdraft',
    cardHandoff:true, contactHandoff:{...sample,purpose:'draft'}, contactInvitation:{request:'expired'},
    selectionSource:{cardApproval:'expired'}
  }
  const cases = Object.entries(extras).flatMap(([key,value]) => [
    {input:{...input,[key]:value}},
    {output:{...output,[key]:value}},
    {output:{...output,items:[row,{...row,[key]:value}]}}
  ]).map(change => ({...lookup,...change,expect:'deny'}))
  exercise(t,[lookup, ...cases])
})
