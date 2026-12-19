/**
 * dsh-antislop core: the rulebook as a skill, plus the mode preference the rulebook
 * asks for.
 *
 * Two Host plugins ship in this package and neither needs the other:
 *   antislop-core  installs the rulebook skill (this file)
 *   dsh-antislop/tree  writes the deeper skill assets into a workspace on demand
 *
 * The mode preference lives here because the rulebook reads it on every
 * activation. One file, one shape, so the preference reaches every session.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { homedir } from 'node:os'
import path from 'node:path'
import { createRulebookProvider } from './provider.js'
import { RULEBOOK, VERSION } from './assets.js'

export const name = 'dsh-antislop'
export const inject = ['skills', 'tools']

/** Row config from the bundle patch. No schema package is imported: a profile resolves this manifest, not ours. */
export function resolveConfig(config = {}) {
  return {
    skillName: typeof config.skillName === 'string' && config.skillName.trim() !== '' ? config.skillName.trim() : 'dsh-antislop',
    skillDescription: typeof config.skillDescription === 'string' && config.skillDescription.trim() !== ''
      ? config.skillDescription.trim()
      : 'Anti-slop rules for AI coding agents. Use before building, editing, or reviewing UI, web pages, user-facing copy, or code comments: the 40-rule filter, the Delivery Gate, and the liveliness dials that stop generic AI output.',
    registerSkill: config.registerSkill !== false,
    settingsPath: typeof config.settingsPath === 'string' ? config.settingsPath.trim() : '',
  }
}

export async function apply(ctx, rawConfig) {
  const config = resolveConfig(rawConfig)
  // The built module carries the rulebook; a source checkout that never ran the
  // build falls back to the file so the skill is never registered empty.
  const rulebook = RULEBOOK !== '' ? RULEBOOK : await readFile(path.join(import.meta.dirname, '..', 'tree', 'core.md'), 'utf8')
  const coreDescription = config.skillDescription

  if (config.registerSkill) {
    ctx.skills.registerProvider(() => createRulebookProvider({
      providerName: 'antislop',
      coreName: config.skillName,
      coreDescription,
      version: VERSION,
      rulebook,
    }))
  }

  const settingsFile = config.settingsPath === ''
    ? path.join(process.env.XDG_CONFIG_HOME || path.join(homedir(), '.config'), 'dsh-antislop', 'settings.json')
    : config.settingsPath

  /** Read only the `mode` field, and only as data. A broken file never blocks a session. */
  async function readMode() {
    try {
      const parsed = JSON.parse(await readFile(settingsFile, 'utf8'))
      const mode = parsed?.mode
      return mode === 'during' || mode === 'after' || mode === 'ask' ? mode : undefined
    } catch {
      return undefined
    }
  }

  ctx.tools.register({
    name: 'dsh-antislop_mode',
    description: 'Read or save the antislop usage mode that the rulebook asks for on first activation. Call it with no argument to read the saved preference; pass a mode to save one for every future session. The user must ask you to save a preference.',
    input: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          mode: {
            type: 'string',
            enum: ['during', 'after', 'ask'],
            description: 'during: apply the rules while writing. after: audit existing work and list what to fix. ask: keep asking once per session.',
          },
        },
      },
      async validate(args) {
        return args
      },
    },
    async execute(args) {
      if (args.mode === undefined) {
        const mode = await readMode()
        return {
          file: settingsFile,
          mode: mode ?? null,
          note: mode === undefined
            ? 'No saved mode. The rulebook asks once per session and does not write this file.'
            : 'Saved mode in force; the rulebook announces it once per session.',
        }
      }
      await mkdir(path.dirname(settingsFile), { recursive: true })
      let current = {}
      try {
        const parsed = JSON.parse(await readFile(settingsFile, 'utf8'))
        if (parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)) current = parsed
      } catch {
        // A missing or malformed file is replaced, never merged blindly.
      }
      await writeFile(settingsFile, `${JSON.stringify({ ...current, mode: args.mode }, null, 2)}\n`, 'utf8')
      return { file: settingsFile, mode: args.mode, saved: true }
    },
  })
}
