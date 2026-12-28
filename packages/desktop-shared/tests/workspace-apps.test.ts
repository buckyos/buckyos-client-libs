import { test } from 'vitest'
import { isWorkspaceAppId, normalizeZoneHost, workspaceAppId, workspaceApps, workspaceCoverPreview, workspaceIdFromAppId, workspaceTarget } from '../src/workspaceApps.ts'

function assertEquals(actual: unknown, expected: unknown, what: string) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(`${what}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`)
}


test('workspace launcher identities use the short host label, scoped to the joined zone', () => {
  for (const id of ['ws_0001a0b3', 'ws_9912zzzz', 'ws_26120000']) {
    const label = workspaceAppId(id)!
    assertEquals(workspaceIdFromAppId(label), id, 'local roundtrip')
    const joined = workspaceAppId(id, ' Team.Example. ')!
    assertEquals(joined, label + '.team.example', 'normalized host')
    assertEquals(workspaceTarget(joined), { workspaceId: id, zoneHost: 'team.example' }, 'remote roundtrip')
    assertEquals(workspaceIdFromAppId(joined), null, 'foreign label is never a local workspace')
  }
  for (const id of ['aiws-2613a0b3', 'aiws-2600a0b3', 'aiws-2612A0b3', 'aiws-2612a0b3.', 'aiws-2612a0b3?entry=x', 'aiworkspace', 'aiws-2612a0b3.Evil']) {
    assertEquals(isWorkspaceAppId(id), false, id)
  }
  for (const host of ['', 'a..b', '-abc', 'https://site', 'a/b', 'a@b', 'a:8080', 'a#b', 'a'.repeat(64)]) {
    assertEquals(normalizeZoneHost(host), null, host)
  }
})

test('workspace app entries require visible directory rows and do not override installed or system ids', () => {
  const local = { workspace_id: 'ws_2612a0b3', title: 'Notes', owner_principal: 'other' }
  const joined = { ...local, zone_host: 'example.org' }
  const apps = workspaceApps([local, local, joined], [joined, local, { ...joined, zone_host: 'bad?x' }], [])
  assertEquals(apps.map(app => app.id), ['aiws-2612a0b3', 'aiws-2612a0b3.example.org'], 'duplicate and invalid rows')
  assertEquals(apps[0].title !== apps[1].title, true, 'distinguishable names')
  assertEquals(workspaceApps([{ ...local, title: 'New' }], [], [])[0].color, apps[0].color, 'stable color')
  assertEquals(workspaceApps([local], [joined], apps.map(app => app.id)), [], 'collisions')
  assertEquals(workspaceCoverPreview({ ...local, cover_preview: 'https://other/track' }), undefined, 'external icons are ignored')
  assertEquals(workspaceCoverPreview({ ...local, cover_preview: 'data:image/jpeg;base64,AA==' }), 'data:image/jpeg;base64,AA==', 'inline thumbnail')
})
