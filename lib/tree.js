/**
 * dsh-antislop/tree: write the deeper skill assets into a workspace, on demand.
 *
 * The rulebook is one skill, so it needs no setup. The six deeper skills each need
 * their own `<name>/SKILL.md` before DSH's filesystem provider can see them, and
 * the model must never fetch its own instructions from the network. This plugin
 * ships those files inline and writes them only when the user asks for them.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { SKILLS, VERSION } from './assets.js'

export const name = 'dsh-antislop/tree'
export const inject = ['tools']

/** Row config from the bundle patch. No schema package is imported: a profile resolves this manifest, not ours. */
export function resolveConfig(config = {}) {
  return {
    defaultTarget: typeof config.defaultTarget === 'string' && config.defaultTarget.trim() !== ''
      ? config.defaultTarget.trim()
      : '.dsh/skills',
    keepExisting: config.keepExisting !== false,
  }
}

export async function apply(ctx, rawConfig) {
  const config = resolveConfig(rawConfig)
  ctx.tools.register({
    name: 'dsh-antislop_install_skills',
    description: `Write the antislop skill folders (version ${VERSION}) into a skill root. Call it only when the user asks to install or refresh the deeper antislop skills. It writes files and needs their approval first.`,
    input: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          target: {
            type: 'string',
            description: 'Skill root to write into. Relative paths resolve against the session workspace. Defaults to the plugin setting.',
          },
          skills: {
            type: 'array',
            items: { type: 'string' },
            description: 'Skill folder names to write. Omit for all of them.',
          },
          overwrite: {
            type: 'boolean',
            description: 'Replace folders that already exist. Without it, existing folders are left alone.',
          },
        },
      },
      async validate(args) {
        return args
      },
    },
    async execute(args, exec) {
      const cwd = exec.agent === undefined ? undefined : await ctx.workingDirectory.ensure(exec.agent, exec.signal)
      const target = path.resolve(cwd ?? process.cwd(), (args.target ?? config.defaultTarget).trim())
      const wanted = args.skills === undefined || args.skills.length === 0
        ? SKILLS
        : SKILLS.filter(skill => args.skills.includes(skill.name))
      const missing = (args.skills ?? []).filter(name => !SKILLS.some(skill => skill.name === name))
      if (missing.length > 0) {
        throw new Error(`unknown antislop skill: ${missing.join(', ')}. Available: ${SKILLS.map(skill => skill.name).join(', ')}`)
      }
      const replace = args.overwrite === true || !config.keepExisting
      const written = []
      const kept = []
      for (const skill of wanted) {
        const root = path.join(target, skill.name)
        for (const file of skill.files) {
          const destination = path.join(root, file.path)
          if (replace) {
            await mkdir(path.dirname(destination), { recursive: true })
            await writeFile(destination, file.text, 'utf8')
            written.push(destination)
            continue
          }
          try {
            await mkdir(path.dirname(destination), { recursive: true })
            await writeFile(destination, file.text, { encoding: 'utf8', flag: 'wx' })
            written.push(destination)
          } catch (error) {
            if (error?.code !== 'EEXIST') throw error
            kept.push(destination)
          }
        }
      }
      return { target, version: VERSION, written, kept, note: 'Skills load when a session starts; open a new session to use them.' }
    },
  })
}
