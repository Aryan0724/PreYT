import path from "node:path"
import { pathToFileURL } from "node:url"

const rootDir = process.cwd()

export async function resolve(specifier, context, nextResolve) {
  if (specifier === "next/server") {
    return nextResolve("next/server.js", context)
  }
  if (specifier === "next/headers") {
    return nextResolve("next/headers.js", context)
  }
  if (specifier.startsWith("@/")) {
    const target = path.join(rootDir, specifier.slice(2))
    const withExt =
      target.endsWith(".ts") || target.endsWith(".tsx") ? target : `${target}.ts`
    return nextResolve(pathToFileURL(withExt).href, context)
  }
  if (
    (specifier.startsWith("./") || specifier.startsWith("../")) &&
    !specifier.endsWith(".ts") &&
    !specifier.endsWith(".js") &&
    !specifier.endsWith(".mjs") &&
    !specifier.endsWith(".json")
  ) {
    try {
      return await nextResolve(`${specifier}.ts`, context)
    } catch {
      return nextResolve(specifier, context)
    }
  }
  return nextResolve(specifier, context)
}
