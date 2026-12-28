// Installs the packed tarball into an empty project outside this repository, the way a consumer gets it, and checks
// what is in it: licenses, types, subpaths, CSS and that there is one WebSDK. `node scripts/test-tarball.mjs [file.tgz]`
// checks a tarball that already exists.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))
const work = realpathSync(mkdtempSync(join(tmpdir(), 'desktop-shared-')))
const windows = process.platform === 'win32'
const npm = (args, cwd) => execFileSync(windows ? 'npm.cmd' : 'npm', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], shell: windows })
const node = (args) => execFileSync(process.execPath, args, { cwd: work, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] })

try {
  let tarball = process.argv[2] && resolve(process.argv[2])
  if (!tarball) {
    const [packed] = JSON.parse(npm(['pack', '--json', '--pack-destination', work], root).replace(/^[^[]*/, ''))
    tarball = join(work, packed.filename)
  }

  writeFileSync(join(work, 'package.json'), JSON.stringify({
    name: 'consumer',
    private: true,
    type: 'module',
    dependencies: { [manifest.name]: `file:${tarball.replaceAll('\\', '/')}`, buckyos: manifest.peerDependencies.buckyos },
    devDependencies: { typescript: manifest.devDependencies.typescript, vite: manifest.devDependencies.vite },
  }))
  npm(['install', '--no-audit', '--no-fund'], work)

  const installed = join(work, 'node_modules', ...manifest.name.split('/'))
  const read = (name) => readFileSync(join(installed, name), 'utf8')
  assert.equal(JSON.parse(read('package.json')).license, 'Apache-2.0')
  for (const name of ['LICENSE', 'NOTICE']) assert.equal(read(name), readFileSync(join(root, '..', '..', name), 'utf8'), name)
  assert.deepEqual(readdirSync(installed).filter((name) => name !== 'node_modules').sort(), ['LICENSE', 'NOTICE', 'README.md', 'dist', 'package.json'])
  assert(!existsSync(join(installed, 'node_modules', 'buckyos')), 'the WebSDK is the consumer\'s')

  const sources = readdirSync(join(root, 'src'), { recursive: true }).map((name) => name.replaceAll('\\', '/'))
  const modules = sources.filter((name) => name.endsWith('.ts')).map((name) => name.slice(0, -3)).sort()
  const shipped = readdirSync(join(installed, 'dist'), { recursive: true }).map((name) => name.replaceAll('\\', '/')).filter((name) => /\.\w+$/.test(name)).sort()
  assert.deepEqual(shipped, [...modules.flatMap((name) => [`${name}.js`, `${name}.d.ts`]), 'tokens.css'].sort())
  assert.equal(read('dist/tokens.css'), readFileSync(join(root, 'src', 'tokens.css'), 'utf8'))

  writeFileSync(join(work, 'all.mjs'), `
import assert from 'node:assert/strict'
import { MsgCenterClient } from 'buckyos'
for (const name of ${JSON.stringify(modules)}) await import('${manifest.name}/' + name)
const { msgCenterOf } = await import('${manifest.name}/channel')
assert(msgCenterOf({ rpc: async () => ({}), fetch: async () => new Response() }) instanceof MsgCenterClient, 'one WebSDK')
`)
  node(['all.mjs'])

  writeFileSync(join(work, 'main.ts'), `
import '${manifest.name}/tokens.css'
import { MsgCenterClient } from 'buckyos'
import { msgCenterOf, type ZoneChannel } from '${manifest.name}/channel'
import { headerModel } from '${manifest.name}/appframe/header'
import { snUsernameFormatError } from '${manifest.name}/snUsername'
${modules.map((name, index) => `import * as m${index} from '${manifest.name}/${name}'`).join('\n')}
const channel: ZoneChannel = { rpc: () => Promise.reject(new Error('unused')), fetch: () => Promise.reject(new Error('unused')) }
const client: MsgCenterClient = msgCenterOf(channel)
// The types are the package's own, not any.
// @ts-expect-error a name is a string
snUsernameFormatError(1)
// @ts-expect-error a channel has rpc and fetch
msgCenterOf({})
console.log(client instanceof MsgCenterClient, headerModel, [${modules.map((_, index) => `m${index}`).join(', ')}])
`)
  writeFileSync(join(work, 'index.html'), '<!doctype html><script type="module" src="/main.ts"></script>')
  writeFileSync(join(work, 'tsconfig.json'), JSON.stringify({
    compilerOptions: { target: 'ES2022', lib: ['ES2023', 'DOM', 'DOM.Iterable'], module: 'ESNext', moduleResolution: 'bundler', strict: true, noEmit: true, types: ['vite/client'], skipLibCheck: true },
    files: ['main.ts'],
  }))
  node(['node_modules/typescript/bin/tsc', '-p', '.'])
  node(['node_modules/vite/bin/vite.js', 'build', '--logLevel', 'warn'])
  const assets = readdirSync(join(work, 'dist', 'assets'))
  const css = assets.filter((name) => name.endsWith('.css')).map((name) => readFileSync(join(work, 'dist', 'assets', name), 'utf8')).join('')
  assert(css.includes('--cp-bg'), 'the tokens are in the bundle')
  const websdk = JSON.parse(readFileSync(join(work, 'node_modules', 'buckyos', 'package.json'), 'utf8')).version
  console.log(`${manifest.name} ${manifest.version}: ${modules.length} modules, tokens.css; WebSDK ${websdk}`)
} finally {
  rmSync(work, { recursive: true, force: true })
}
