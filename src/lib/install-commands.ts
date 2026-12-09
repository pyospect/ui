import { devDependencies } from "../../package.json"
import { REGISTRY_BASE } from "../../packages/pyospectui/theme/version.mjs"

export const shadcn = `npx shadcn@${devDependencies.shadcn}`
export const registryItem = (name: string) => `${REGISTRY_BASE}${name}.json`
