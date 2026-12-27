import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'
import manifest from '../component/component.json' with {type:'json'}
import connector from '../component/connectors/carddav.json' with {type:'json'}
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

const read = path => readFileSync(new URL(path,runtime),'utf8')
const skill = manifest.skills.find(s => s.id === 'carddav')
const text = read(skill.entry)
const [en,zh] = text.split('\n## 简体中文\n')
const languages = [['en',en],['zh-Hans',zh]]

test('Discovery and native field prompts in both languages resolve to the independent Nextcloud binding', () => {
  assert.equal(skill.entry,'skills/carddav/SKILL.md')
  assert.deepEqual(skill.requires,['connector:carddav'])
  assert.deepEqual(skill.optionalRequires ?? [],[])
  assert.ok(text.startsWith('---\nname: carddav\ndescription: ' + skill.description + '\n---\n\n## English\n'))
  assert.deepEqual(skill.examples,languages.map(([,body]) => body.match(/^> (.+)$/m)[1]))
  const view = manifest.views.find(v => v.id === 'carddav')
  assert.deepEqual(view.requires,skill.requires)
  const page = JSON.parse(read(view.entry))
  const labels = [page.title]
  for (const field of ['phones','emails']) {
    const action = page.actions.find(a => a.id === field)
    assert.equal(action.operation,field)
    assert.deepEqual(action.input,{resource:'$state.resource',id:'$row.id'})
    labels.push(action.name)
  }
  for (const [tag,body] of languages) {
    const messages = JSON.parse(read('locales/' + tag + '.json'))
    for (const field of ['name','description']) {
      const value = messages['skill.carddav.'+field]
      if (tag === 'en') assert.equal(value,skill[field])
      else assert.match(value,/\p{Script=Han}/u)
    }
    for (const label of labels) {
      const localized = messages[label.replace(/^@l10n:/,'')]
      assert.ok(localized && body.includes('**'+localized+'**'),tag+' '+label)
    }
  }
})

test('Both guides keep paging explicit and transfer approval on the native device', () => {
  for (const [tag,body] of languages) {
    const names = [...new Set([...body.matchAll(/`([^`]+)`/g)].map(m => m[1]))]
    assert.deepEqual(names, ['lookup','card.read','card.agent','query','resource','offset','items','name',
      'organization','next','-1'],tag)
    assert.doesNotMatch(body,/https?:\/\/|\$row\.|\$state\.|selectionSource|contactHandoff|cardHandoff|localdraft/i)
    const rules = tag === 'en'
      ? ['local model','Keep identical rows separate','Never make a second tool call','discard prior results',
          'Never write, approve, transfer or send','same non-project Area','fresh approval','strong ETag',
          'entry number, label and exact address','initiating device','separate storage permission',
          'invitation preview','Neither path sends anything']
      : ['本地模型','相同行分别保留','本轮禁止再次调用工具','弃用旧结果','技能禁止写入、审批、转交或发送',
          '同一非项目领域','重新审批','强 ETag','条目编号、标签和完整地址','仅发起设备','通讯录的存储授权',
          '邀请预览','两条路径都不会发送']
    for (const phrase of rules) assert.ok(body.includes(phrase),tag+' '+phrase)
  }
})
