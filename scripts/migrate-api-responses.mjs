#!/usr/bin/env node
/**
 * Batch migrate API route handlers to { success, data } response format.
 */
import fs from 'fs'
import path from 'path'

const API_ROOT = path.join(process.cwd(), 'app/api')
const RESPONSE_IMPORT =
  "import { apiSuccess, created, unauthorized, forbidden, notFound, validationError, badRequest, conflict, internalError } from '@/lib/api/response'"

const SKIP_PATHS = ['/api/auth/', '/api/content-map/route.ts']

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full, files)
    else if (entry.name === 'route.ts') files.push(full)
  }
  return files
}

function shouldSkip(file) {
  const rel = file.replace(process.cwd(), '')
  return SKIP_PATHS.some((p) => rel.includes(p))
}

function ensureImport(content) {
  if (content.includes("@/lib/api/response")) return content
  const lines = content.split('\n')
  let lastImport = -1
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith('import ')) lastImport = i
  }
  if (lastImport >= 0) {
    lines.splice(lastImport + 1, 0, RESPONSE_IMPORT)
    return lines.join('\n')
  }
  return `${RESPONSE_IMPORT}\n${content}`
}

function migrateContent(content) {
  let c = content

  // Error responses by status
  c = c.replace(
    /return NextResponse\.json\(\s*\{\s*error:\s*(`[^`]+`|'[^']+'|"[^"]+")(?:\s*,\s*details:[\s\S]*?)?\s*\}\s*,\s*\{\s*status:\s*401\s*\}\s*\)/g,
    'return unauthorized($1)'
  )
  c = c.replace(
    /return NextResponse\.json\(\s*\{\s*error:\s*(`[^`]+`|'[^']+'|"[^"]+")(?:\s*,\s*details:[\s\S]*?)?\s*\}\s*,\s*\{\s*status:\s*403\s*\}\s*\)/g,
    'return forbidden($1)'
  )
  c = c.replace(
    /return NextResponse\.json\(\s*\{\s*error:\s*(`[^`]+`|'[^']+'|"[^"]+")\s*\}\s*,\s*\{\s*status:\s*404\s*\}\s*\)/g,
    'return notFound($1)'
  )
  c = c.replace(
    /return NextResponse\.json\(\s*\{\s*error:\s*(`[^`]+`|'[^']+'|"[^"]+")\s*\}\s*,\s*\{\s*status:\s*409\s*\}\s*\)/g,
    'return conflict($1)'
  )
  c = c.replace(
    /return NextResponse\.json\(\s*\{\s*error:\s*(`[^`]+`|'[^']+'|"[^"]+")\s*\}\s*,\s*\{\s*status:\s*400\s*\}\s*\)/g,
    'return badRequest($1)'
  )
  c = c.replace(
    /return NextResponse\.json\(\s*\{\s*error:\s*(`[^`]+`|'[^']+'|"[^"]+")\s*\}\s*,\s*\{\s*status:\s*422\s*\}\s*\)/g,
    'return validationError($1)'
  )
  c = c.replace(
    /return NextResponse\.json\(\s*\{\s*error:\s*(`[^`]+`|'[^']+'|"[^"]+")\s*\}\s*,\s*\{\s*status:\s*500\s*\}\s*\)/g,
    'return internalError($1)'
  )
  c = c.replace(
    /return NextResponse\.json\(\s*\{\s*error:\s*(`[^`]+`|'[^']+'|"[^"]+")\s*\}\s*,\s*\{\s*status:\s*503\s*\}\s*\)/g,
    'return internalError($1)'
  )

  // Generic error with dynamic message
  c = c.replace(
    /return NextResponse\.json\(\s*\{\s*error:\s*(error instanceof Error \? error\.message : [`'"][^`'"]+[`'"])\s*\}\s*,\s*\{\s*status:\s*500\s*\}\s*\)/g,
    'return internalError($1)'
  )

  // success: true legacy
  c = c.replace(
    /return NextResponse\.json\(\s*\{\s*success:\s*true(?:,\s*([^}]+))?\s*\}\s*\)/g,
    (_, rest) => {
      if (!rest) return 'return apiSuccess({ saved: true })'
      return `return apiSuccess({ ${rest.trim()} })`
    }
  )

  // return NextResponse.json(data, { status: 201 })
  c = c.replace(
    /return NextResponse\.json\(([\s\S]*?),\s*\{\s*status:\s*201\s*\}\s*\)/g,
    'return created($1)'
  )

  // Skip binary responses - only replace json returns that are single line simple cases first
  // Multi-line return NextResponse.json( ... ) without status -> apiSuccess
  // Careful: don't replace new NextResponse(

  // Simple single-expression json returns
  c = c.replace(
    /return NextResponse\.json\(([^;\n]+)\)(?!\s*,)/g,
    (match, expr) => {
      if (expr.includes('new NextResponse')) return match
      if (expr.trim().startsWith('{ success:')) return match
      if (expr.includes('error')) return match
      return `return apiSuccess(${expr})`
    }
  )

  return c
}

function migrateFile(file) {
  if (shouldSkip(file)) return { file, changed: false, skipped: true }
  const original = fs.readFileSync(file, 'utf8')
  let content = ensureImport(original)
  content = migrateContent(content)
  const changed = content !== original
  if (changed) fs.writeFileSync(file, content)
  return { file, changed, skipped: false }
}

const files = walk(API_ROOT)
const results = files.map(migrateFile)
const changed = results.filter((r) => r.changed)
console.log(`Migrated ${changed.length} / ${files.length} route files`)
for (const r of changed) {
  console.log(' -', path.relative(process.cwd(), r.file))
}
