import {DEMO_LOGIN, handleDemoRequest} from '../server'

const PDS = 'https://bsky.social/xrpc'

async function login() {
  const res = await handleDemoRequest(
    `${PDS}/com.atproto.server.createSession`,
    {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        identifier: `${DEMO_LOGIN.username}.bsky.social`,
        password: DEMO_LOGIN.password,
      }),
    },
  )
  return res
}

type Timeline = {feed: {post: {embed?: {$type: string}}}[]}

async function authed(nsid: string): Promise<Timeline> {
  const session = (await (await login())!.json()) as {accessJwt: string}
  const res = await handleDemoRequest(`${PDS}/${nsid}`, {
    headers: {Authorization: `Bearer ${session.accessJwt}`},
  })
  return (await res!.json()) as Timeline
}

describe('demo account', () => {
  it('signs in with the demo credentials', async () => {
    const res = await login()
    expect(res?.status).toBe(200)
    const session = (await res!.json()) as {handle: string}
    expect(session.handle).toBe('demo.liquid.social')
  })

  it('rejects a wrong password for the demo user', async () => {
    const res = await handleDemoRequest(
      `${PDS}/com.atproto.server.createSession`,
      {
        method: 'POST',
        body: JSON.stringify({identifier: 'demo', password: 'nope'}),
      },
    )
    expect(res?.status).toBe(401)
  })

  it('leaves other accounts and signed-out requests alone', async () => {
    const other = await handleDemoRequest(
      `${PDS}/com.atproto.server.createSession`,
      {
        method: 'POST',
        body: JSON.stringify({
          identifier: 'someone.bsky.social',
          password: 'x',
        }),
      },
    )
    expect(other).toBeUndefined()
    const anon = await handleDemoRequest(`${PDS}/app.bsky.feed.getTimeline`)
    expect(anon).toBeUndefined()
  })

  it('serves a timeline with photos and videos', async () => {
    const data = await authed('app.bsky.feed.getTimeline')
    expect(data.feed.length).toBeGreaterThan(5)
    const types = data.feed.map(item => item.post.embed?.$type)
    expect(types).toContain('app.bsky.embed.images#view')
    expect(types).toContain('app.bsky.embed.video#view')
  })

  it('keeps every embedded image URI under the 8 KiB lexicon limit', async () => {
    const data = await authed('app.bsky.feed.getTimeline')
    const uris: string[] = []
    const walk = (v: unknown) => {
      if (typeof v === 'string' && v.startsWith('data:')) uris.push(v)
      else if (v && typeof v === 'object') Object.values(v).forEach(walk)
    }
    walk(data)
    expect(uris.length).toBeGreaterThan(0)
    for (const uri of uris) expect(uri.length).toBeLessThan(8192)
  })
})
