import type { Condition } from './types'

export interface EvalContext {
  solvedIds: ReadonlySet<string>
  discoveredClueIds: ReadonlySet<string>
}

export function evalCondition(cond: Condition | undefined, ctx: EvalContext): boolean {
  if (!cond) return true
  if ('solved' in cond) return ctx.solvedIds.has(cond.solved)
  if ('notSolved' in cond) return !ctx.solvedIds.has(cond.notSolved)
  if ('discovered' in cond) return ctx.discoveredClueIds.has(cond.discovered)
  return cond.all.every((c) => evalCondition(c, ctx))
}

export function assetUrl(path: string): string {
  const clean = path.replace(/^\/+/, '')
  return `${import.meta.env.BASE_URL}${clean}`
}
