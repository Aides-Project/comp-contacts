import assert from 'node:assert/strict'
import {test} from 'node:test'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {project} from './tools.mjs'
import page from '../component/views/contacts.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}
import cases from './fixtures/contracts.json' with {type:'json'}

const [card] = page.chat
const results = cases.filter(c => c.connector === card.connector && c.operation === card.operation &&
  c.caller === 'agent' && c.expect === 'accept').map(c => c.output)
const list = page.layout.flatMap(node => node.children ?? [])
  .find(node => node.type === 'result' && node.action === 'search')

test('Only the search receipt can supply a read-only list of names and organizations', () => {
  assert.deepEqual(page.chat, [{
    mode:'summary', connector:'contacts', operation:'search', layout:'list',
    fields:['items.name','items.organization']
  }])
  assert.deepEqual(card.fields, list.fields.map(key => list.itemsKey + '.' + key))
  const matches = results.find(result => result.hasMore)
  assert.equal(matches.next, 2)
  assert.deepEqual(matches.items.map(row => list.fields.map(key => row[key])), [
    ['Alex Moon','Field Studio'], ['Alex Moon','Sky Studio']
  ])
  assert.ok(results.some(result => !result.hasMore && result.items.length === 0))
})

test('The source, disambiguation columns and empty state have both native translations', () => {
  const keys = ['connector.contacts.name', ...list.fields.map(key => list.columns[key].label.replace(/^@l10n:/,'')),
    page.emptyState.replace(/^@l10n:/,'')]
  assert.deepEqual(keys.map(key => en[key]), ['Mac Contacts','Name','Organization','No matches'])
  assert.deepEqual(keys.map(key => zh[key]), ['Mac 通讯录','姓名','组织','没有匹配的联系人'])
})

test('Packaging refuses private search fields, invalid detail projections and automatic requests', t => {
  const {dir,run} = project(t,new URL('../component/', import.meta.url))
  const path = join(dir,'component/views/contacts.json')
  for (const invalid of [
    ...['email','phone','notes'].map(key => ({fields:['items.'+key]})),
    {operation:'get'}, {operation:'update'}, {operation:'search',input:{query:'Moon'}}
  ]) {
    writeFileSync(path,JSON.stringify({...page,chat:[{...card,...invalid}]}))
    assert.match(run(['package'],1).field,/^views\/contacts\.json#\/chat\/0/)
  }
})
