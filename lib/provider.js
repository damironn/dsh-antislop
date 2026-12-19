/**
 * Skill provider for the antislop rulebook.
 *
 * DSH discovers skills through `ctx.skills.registerProvider()`; a provider lists
 * lightweight candidates and loads one body on demand. The rulebook is a single
 * Markdown document, not a `<name>/SKILL.md` folder, so it is registered as one
 * skill instead of six copies of the same rules.
 *
 * Rank 600 matches the bundled-root convention, so a skill folder a user drops
 * into `.dsh/skills` or `~/.dsh/skills` with the same name still wins.
 */
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const RESOURCE_BASE = { kind: 'directory', path: path.join(ROOT, 'tree') }
const INVOCATION = { modelInvocable: true, userInvocable: true }

/**
 * Build the provider object handed to `ctx.skills.registerProvider()`.
 * @param {object} options
 * @param {string} options.providerName - unique name in the skill registry
 * @param {string} options.coreName - skill name facing the model
 * @param {string} options.coreDescription - routing description in the catalog
 * @param {string} options.version - rulebook release
 * @param {string} options.rulebook - rulebook Markdown
 * @returns {import('@deepseek-ai/dsh-skill').SkillProvider}
 */
export function createRulebookProvider({ providerName, coreName, coreDescription, version, rulebook }) {
  const candidate = {
    name: coreName,
    description: coreDescription,
    invocation: INVOCATION,
    provider: providerName,
    source: 'bundled',
    resourceBase: RESOURCE_BASE,
    rank: 600,
    locator: 'antislop:core',
    metadata: { version, maintainer: 'damironn' },
  }

  return {
    name: providerName,
    async list() {
      return [candidate]
    },
    async get(requested) {
      if (requested.name !== coreName) return undefined
      return {
        name: coreName,
        description: coreDescription,
        invocation: INVOCATION,
        provider: providerName,
        source: 'bundled',
        resourceBase: RESOURCE_BASE,
        content: rulebook,
        metadata: { version, maintainer: 'damironn' },
      }
    },
  }
}
