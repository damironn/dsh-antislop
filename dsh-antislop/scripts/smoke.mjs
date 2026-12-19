/**
 * Smoke test: the pieces that must hold before the bundle is installed.
 *
 *   npm test          build, then check assets, provider contract and both tools
 *
 * No DSH runtime is needed: the provider is exercised as a plain object with the
 * same calls the registry makes (`list()`, then `get()` with its own candidate),
 * and the plugins run against a fake context that records what they register.
 */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { rmSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const step = (label) => console.log(`  ${label}`)
const SKILL_NAMES = [
  'dsh-antislop', 'dsh-antislop-code', 'dsh-antislop-copywriting',
  'dsh-antislop-human', 'dsh-antislop-layoutmobile', 'dsh-antislop-ui',
]

execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'build.mjs')], { stdio: 'inherit' })

const { VERSION, RULEBOOK, SKILLS } = await import(path.join(ROOT, 'lib', 'assets.js'))
const { createRulebookProvider } = await import(path.join(ROOT, 'lib', 'provider.js'))

step('assets carry the rulebook')
assert.ok(RULEBOOK.length > 45_000, 'rulebook too small')
assert.match(RULEBOOK, /^# dsh-antislop/ism)
assert.doesNotMatch(RULEBOOK, /miqdad|badjuber|antislop-pixel|First-Run Install Wizard/i, 'foreign leftovers')
assert.match(VERSION, /^\d+\.\d+\.\d+$/)

step('six deeper skills, each with a SKILL.md body')
assert.deepEqual(SKILLS.map(skill => skill.name), SKILL_NAMES)
for (const skill of SKILLS) {
  assert.match(skill.name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `bad skill name ${skill.name}`)
  assert.ok(skill.description.length > 20, `${skill.name}: description too short for routing`)
  assert.ok(skill.description.length <= 500, `${skill.name}: description exceeds the catalog cap`)
  assert.equal(skill.files[0].path, 'SKILL.md')
  assert.match(skill.files[0].text, new RegExp(`^---\\nname: ${skill.name}\\n`))
}

const human = SKILLS.find(skill => skill.name === 'dsh-antislop-human')
step('the contrast check and references travel with the human skill')
assert.ok(human.files.some(file => file.path === 'contrast-check.py'))
assert.equal(human.files.filter(file => file.path.startsWith('references/')).length, 2, 'both references must ship')

step('every referenced file exists in its own folder')
for (const skill of SKILLS) {
  const shipped = new Set(skill.files.map(file => file.path))
  for (const file of skill.files) {
    for (const match of file.text.matchAll(/\]\((references\/[^)]+)\)/g)) {
      assert.ok(shipped.has(match[1]), `${skill.name}/${file.path} links ${match[1]} which is not shipped`)
    }
  }
}

step('provider lists one candidate and loads it')
const provider = createRulebookProvider({
  providerName: 'dsh-antislop',
  coreName: 'dsh-antislop',
  coreDescription: 'Anti-slop rules for AI coding agents.',
  version: VERSION,
  rulebook: RULEBOOK,
})
const listed = await provider.list({})
assert.equal(listed.length, 1)
const [candidate] = listed
assert.equal(candidate.name, 'dsh-antislop')
assert.equal(candidate.provider, 'dsh-antislop', 'candidate must claim the registering provider name')
assert.equal(typeof candidate.rank, 'number')
assert.equal(candidate.invocation.modelInvocable, true)
assert.equal(candidate.invocation.userInvocable, true)
const loaded = await provider.get(candidate, {})
assert.equal(loaded.name, candidate.name, 'loaded definition must match the candidate name')
assert.equal(loaded.content, RULEBOOK)
assert.equal(await provider.get({ ...candidate, name: 'other' }, {}), undefined)

step('tools register through a fake context')
const registered = []
const fakeCtx = {
  skills: { registerProvider: (factory) => { registered.push({ kind: 'provider', provider: factory({ signal: new AbortController().signal, invalidate() {} }) }) } },
  tools: { register: (tool) => { registered.push({ kind: 'tool', tool }) } },
  workingDirectory: { ensure: async () => ROOT },
}
const core = await import(path.join(ROOT, 'lib', 'index.js'))
await core.apply(fakeCtx, { skillName: 'dsh-antislop', skillDescription: 'Anti-slop rules.', registerSkill: true, settingsPath: '' })
const tree = await import(path.join(ROOT, 'lib', 'tree.js'))
await tree.apply(fakeCtx, { defaultTarget: '.dsh/skills', keepExisting: true })
assert.deepEqual(registered.map(entry => entry.kind), ['provider', 'tool', 'tool'])
assert.deepEqual(
  registered.filter(entry => entry.kind === 'tool').map(entry => entry.tool.name),
  ['dsh-antislop_mode', 'dsh-antislop_install_skills'],
)

step('dsh-antislop_install_skills writes the folders')
const modeTool = registered[1].tool
const installTool = registered[2].tool
const scratch = path.join('/tmp', 'dsh-antislop-smoke')
rmSync(scratch, { recursive: true, force: true })
const result = await installTool.execute({ target: scratch }, {})
assert.equal(result.written.length, 9, `expected 9 files, wrote ${result.written.length}`)
assert.ok(result.written.some(file => file.endsWith(path.join('dsh-antislop-ui', 'SKILL.md'))))
const again = await installTool.execute({ target: scratch }, {})
assert.equal(again.written.length, 0, 'second run must not overwrite')
assert.equal(again.kept.length, 9)
await assert.rejects(() => installTool.execute({ skills: ['antislop-pixel'] }, {}), /unknown antislop skill/)

step('dsh-antislop_mode reports the preference path')
const read = await modeTool.execute({}, {})
assert.equal(typeof read.file, 'string')
assert.ok(read.file.endsWith(path.join('dsh-antislop', 'settings.json')), read.file)

console.log('ok')
