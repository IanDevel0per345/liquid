/*
 * Liquid demo account: an in-app stand-in for the backend, so the app can be
 * explored without an account or a server. Signing in with the demo
 * credentials (see DEMO_LOGIN) is answered locally and every later request
 * made with a demo session is answered from the sample data below. Requests
 * made without a demo session are never touched and go to the real network.
 */
import {
  DEMO_AVATARS,
  DEMO_PHOTOS,
  DEMO_VIDEO_THUMBS,
} from '#/lib/demoAccount/media'

/** Credentials that open the demo account. */
export const DEMO_LOGIN = {
  username: 'demo',
  password: 'demo',
} as const

const DEMO_HOST = 'demo.liquid.invalid'
const DEMO_DID = 'did:plc:liquiddemoaccount0000000'
const DEMO_HANDLE = 'demo.liquid.social'
const CID = 'bafyreihzzvalcnieismyr6cdw4dqbu2sd4mkioxx7lybklwmll2yryfrhu'
/* Blobs use the raw codec. */
const BLOB_CID = 'bafkreihzzvalcnieismyr6cdw4dqbu2sd4mkioxx7lybklwmll2yryfrhu'
const NOW = Date.now()
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'

/* Two public HLS test streams used by the sample Reels. */
const VIDEOS = [
  'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
  'https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_fmp4/master.m3u8',
]

type Json = Record<string, unknown>

function b64url(input: string) {
  let out = ''
  for (let i = 0; i < input.length; i += 3) {
    const a = input.charCodeAt(i)
    const hasB = i + 1 < input.length
    const hasC = i + 2 < input.length
    const b = hasB ? input.charCodeAt(i + 1) : 0
    const c = hasC ? input.charCodeAt(i + 2) : 0
    out += B64[a >> 2]
    out += B64[((a & 3) << 4) | (b >> 4)]
    if (hasB) out += B64[((b & 15) << 2) | (c >> 6)]
    if (hasC) out += B64[c & 63]
  }
  return out
}

function makeJwt(scope: string) {
  const iat = Math.floor(NOW / 1000)
  const header = b64url(JSON.stringify({typ: 'JWT', alg: 'none'}))
  const payload = b64url(
    JSON.stringify({
      scope,
      sub: DEMO_DID,
      aud: `did:web:${DEMO_HOST}`,
      iat,
      exp: iat + 60 * 60 * 24 * 365 * 10,
    }),
  )
  return `${header}.${payload}.demo`
}

function isDemoToken(authorization: string | null) {
  const payload = authorization?.replace(/^Bearer\s+/i, '').split('.')[1]
  if (!payload) return false
  let bits = ''
  for (const ch of payload) {
    const v = B64.indexOf(ch)
    if (v < 0) return false
    bits += v.toString(2).padStart(6, '0')
  }
  let text = ''
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    text += String.fromCharCode(parseInt(bits.slice(i, i + 8), 2))
  }
  return text.includes(DEMO_DID)
}

const iso = (minutesAgo: number) =>
  new Date(NOW - minutesAgo * 60 * 1000).toISOString()

/* ---------------------------------------------------------------- people */

type Person = {did: string; handle: string; name: string; bio: string}
const PEOPLE: Person[] = [
  {
    did: DEMO_DID,
    handle: DEMO_HANDLE,
    name: 'Demo Liquid',
    bio: 'Conta de demonstração da Liquid. Posts e Reels em um só lugar.',
  },
  {
    did: 'did:plc:liquiddemoana00000000000',
    handle: 'ana.liquid.social',
    name: 'Ana Costa',
    bio: 'Fotografia, café e cidades.',
  },
  {
    did: 'did:plc:liquiddemoleo00000000000',
    handle: 'leo.liquid.social',
    name: 'Leo Martins',
    bio: 'Design de produto. Preto e branco é suficiente.',
  },
  {
    did: 'did:plc:liquiddemomia00000000000',
    handle: 'mia.liquid.social',
    name: 'Mia Rocha',
    bio: 'Vídeos curtos, música e movimento.',
  },
  {
    did: 'did:plc:liquiddemoravi0000000000',
    handle: 'ravi.liquid.social',
    name: 'Ravi Nair',
    bio: 'Engenharia de software e redes abertas.',
  },
  {
    did: 'did:plc:liquiddemosofia000000000',
    handle: 'sofia.liquid.social',
    name: 'Sofia Lima',
    bio: 'Livros, cinema e conversa boa.',
  },
]

const avatarOf = (i: number) => DEMO_AVATARS[i % DEMO_AVATARS.length]

function profileBasic(i: number): Json {
  const p = PEOPLE[i]
  return {
    did: p.did,
    handle: p.handle,
    displayName: p.name,
    avatar: avatarOf(i),
    viewer: {
      muted: false,
      blockedBy: false,
      ...(i > 0
        ? {following: `at://${DEMO_DID}/app.bsky.graph.follow/3demo${i}`}
        : {}),
    },
    labels: [],
    createdAt: iso(60 * 24 * 90),
  }
}

function profileDetailed(i: number): Json {
  const p = PEOPLE[i]
  return {
    ...profileBasic(i),
    description: p.bio,
    banner: DEMO_PHOTOS[(i + 2) % DEMO_PHOTOS.length],
    followersCount: 120 + i * 37,
    followsCount: 80 + i * 11,
    postsCount: 24 + i * 5,
    indexedAt: iso(60 * 24 * 30),
  }
}

const others = () => PEOPLE.slice(1).map((_p, i) => profileBasic(i + 1))

const personIndex = (actor: string | null) =>
  Math.max(
    0,
    PEOPLE.findIndex(p => p.did === actor || p.handle === actor),
  )

/* ----------------------------------------------------------------- posts */

type SamplePost = {
  by: number
  text: string
  minutes: number
  photo?: number
  video?: number
  likes: number
  replies: number
  reposts: number
}

const POSTS: SamplePost[] = [
  {
    by: 1,
    text: 'Primeira manhã com a Liquid. Interface preta e branca, sem ruído, só o que importa.',
    minutes: 6,
    photo: 0,
    likes: 48,
    replies: 6,
    reposts: 9,
  },
  {
    by: 2,
    text: 'Pequeno experimento: tudo em duas cores. O contraste faz o trabalho que a cor fazia.',
    minutes: 19,
    likes: 131,
    replies: 14,
    reposts: 22,
  },
  {
    by: 3,
    text: 'Ensaio de ontem, direto do estúdio. Movimento é tudo.',
    minutes: 33,
    video: 0,
    likes: 302,
    replies: 21,
    reposts: 40,
  },
  {
    by: 4,
    text: 'Redes abertas funcionam melhor quando você é dono da sua conta. Esse é o ponto.',
    minutes: 52,
    likes: 87,
    replies: 11,
    reposts: 15,
  },
  {
    by: 5,
    text: 'Fim de semana de leitura. Recomendações são muito bem-vindas.',
    minutes: 80,
    photo: 3,
    likes: 64,
    replies: 18,
    reposts: 4,
  },
  {
    by: 3,
    text: 'Reels e Posts na mesma conta: um para dizer, outro para mostrar.',
    minutes: 110,
    video: 1,
    likes: 215,
    replies: 9,
    reposts: 31,
  },
  {
    by: 1,
    text: 'A luz da cidade às seis da tarde.',
    minutes: 160,
    photo: 1,
    likes: 190,
    replies: 7,
    reposts: 12,
  },
  {
    by: 2,
    text: 'Dica de design: se precisa de uma cor para destacar algo, talvez o layout ainda não esteja claro.',
    minutes: 240,
    photo: 4,
    likes: 410,
    replies: 33,
    reposts: 58,
  },
  {
    by: 4,
    text: 'Commit do dia: menos código, mais testes.',
    minutes: 300,
    likes: 76,
    replies: 5,
    reposts: 3,
  },
  {
    by: 0,
    text: 'Bem-vindo(a) ao modo demonstração da Liquid. Tudo aqui é de exemplo, nada é salvo em servidor.',
    minutes: 400,
    photo: 5,
    likes: 12,
    replies: 2,
    reposts: 1,
  },
]

const postUri = (idx: number) =>
  `at://${PEOPLE[POSTS[idx].by].did}/app.bsky.feed.post/3demo${String(
    idx,
  ).padStart(4, '0')}`

function embedView(p: SamplePost): Json | undefined {
  if (p.photo !== undefined) {
    return {
      $type: 'app.bsky.embed.images#view',
      images: [
        {
          thumb: DEMO_PHOTOS[p.photo],
          fullsize: DEMO_PHOTOS[p.photo],
          alt: 'Imagem de exemplo',
          aspectRatio: {width: 4, height: 5},
        },
      ],
    }
  }
  if (p.video !== undefined) {
    return {
      $type: 'app.bsky.embed.video#view',
      cid: CID,
      playlist: VIDEOS[p.video % VIDEOS.length],
      thumbnail: DEMO_VIDEO_THUMBS[p.video % DEMO_VIDEO_THUMBS.length],
      aspectRatio: {width: 9, height: 16},
    }
  }
  return undefined
}

function embedRecord(p: SamplePost): Json | undefined {
  const blob = {
    $type: 'blob',
    ref: {$link: BLOB_CID},
    mimeType: 'image/png',
    size: 1000,
  }
  if (p.photo !== undefined) {
    return {
      $type: 'app.bsky.embed.images',
      images: [
        {
          image: blob,
          alt: 'Imagem de exemplo',
          aspectRatio: {width: 4, height: 5},
        },
      ],
    }
  }
  if (p.video !== undefined) {
    return {
      $type: 'app.bsky.embed.video',
      video: {...blob, mimeType: 'video/mp4'},
      aspectRatio: {width: 9, height: 16},
    }
  }
  return undefined
}

function postView(idx: number): Json {
  const p = POSTS[idx]
  const embed = embedView(p)
  const recordEmbed = embedRecord(p)
  return {
    uri: postUri(idx),
    cid: CID,
    author: profileBasic(p.by),
    record: {
      $type: 'app.bsky.feed.post',
      text: p.text,
      createdAt: iso(p.minutes),
      langs: ['pt'],
      ...(recordEmbed ? {embed: recordEmbed} : {}),
    },
    ...(embed ? {embed} : {}),
    replyCount: p.replies,
    repostCount: p.reposts,
    likeCount: p.likes,
    quoteCount: 0,
    indexedAt: iso(p.minutes),
    labels: [],
    viewer: {},
  }
}

const feedItems = () => POSTS.map((_p, i) => ({post: postView(i)}))

/* --------------------------------------------------------- notifications */

function notifications(): Json[] {
  const subject = `at://${DEMO_DID}/app.bsky.feed.post/3demo0009`
  const mk = (n: number, by: number, reason: string, minutes: number) => ({
    uri: `at://${PEOPLE[by].did}/app.bsky.notif/3demo${n}`,
    cid: CID,
    author: profileBasic(by),
    reason,
    ...(reason === 'follow' ? {} : {reasonSubject: subject}),
    record:
      reason === 'follow'
        ? {
            $type: 'app.bsky.graph.follow',
            subject: DEMO_DID,
            createdAt: iso(minutes),
          }
        : reason === 'like'
          ? {
              $type: 'app.bsky.feed.like',
              subject: {uri: subject, cid: CID},
              createdAt: iso(minutes),
            }
          : {
              $type: 'app.bsky.feed.post',
              text: 'Adorei o visual! Ficou muito limpo.',
              createdAt: iso(minutes),
            },
    isRead: n > 2,
    indexedAt: iso(minutes),
    labels: [],
  })
  return [
    mk(1, 3, 'follow', 4),
    mk(2, 1, 'like', 12),
    mk(3, 5, 'reply', 25),
    mk(4, 2, 'like', 70),
    mk(5, 4, 'follow', 150),
  ]
}

/* ---------------------------------------------------------------- router */

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {'Content-Type': 'application/json'},
  })
}

const GENERATOR_URI = `at://${DEMO_DID}/app.bsky.feed.generator/liquid-foryou`

function generator(): Json {
  return {
    uri: GENERATOR_URI,
    cid: CID,
    did: `did:web:${DEMO_HOST}`,
    creator: profileBasic(1),
    displayName: 'For you',
    description: 'Posts de exemplo da Liquid.',
    likeCount: 100,
    indexedAt: iso(1000),
    labels: [],
    viewer: {},
  }
}

function preferences(): Json {
  return {
    preferences: [
      {
        $type: 'app.bsky.actor.defs#savedFeedsPrefV2',
        items: [
          {type: 'timeline', value: 'following', pinned: true, id: 'demo1'},
          {type: 'feed', value: GENERATOR_URI, pinned: true, id: 'demo2'},
        ],
      },
      {
        $type: 'app.bsky.actor.defs#personalDetailsPref',
        birthDate: '1995-01-01T00:00:00.000Z',
      },
    ],
  }
}

function didDoc(): Json {
  return {
    '@context': ['https://www.w3.org/ns/did/v1'],
    id: DEMO_DID,
    alsoKnownAs: [`at://${DEMO_HANDLE}`],
    service: [
      {
        id: '#atproto_pds',
        type: 'AtprotoPersonalDataServer',
        serviceEndpoint: `https://${DEMO_HOST}`,
      },
    ],
  }
}

function session(): Json {
  return {
    accessJwt: makeJwt('com.atproto.access'),
    refreshJwt: makeJwt('com.atproto.refresh'),
    handle: DEMO_HANDLE,
    did: DEMO_DID,
    didDoc: didDoc(),
    email: 'demo@liquid.invalid',
    emailConfirmed: true,
    emailAuthFactor: false,
    active: true,
  }
}

type Handler = (url: URL, body: Json) => unknown

const HANDLERS: Record<string, Handler> = {
  'com.atproto.server.getSession': () => {
    const {accessJwt: _a, refreshJwt: _r, ...rest} = session()
    return rest
  },
  'com.atproto.server.refreshSession': session,
  'com.atproto.server.describeServer': () => ({
    did: `did:web:${DEMO_HOST}`,
    availableUserDomains: ['.liquid.social'],
    inviteCodeRequired: false,
  }),
  'com.atproto.identity.resolveHandle': () => ({did: DEMO_DID}),
  'com.atproto.repo.createRecord': (_u, body) => ({
    uri: `at://${DEMO_DID}/${String(body.collection)}/3demo${Date.now()}`,
    cid: CID,
    commit: {cid: CID, rev: '3demo'},
  }),
  'com.atproto.repo.deleteRecord': () => ({}),
  'com.atproto.repo.putRecord': () => ({
    uri: `at://${DEMO_DID}/app.bsky.actor.profile/self`,
    cid: CID,
  }),
  'com.atproto.repo.getRecord': () => ({
    uri: `at://${DEMO_DID}/app.bsky.actor.profile/self`,
    cid: CID,
    value: {
      $type: 'app.bsky.actor.profile',
      displayName: PEOPLE[0].name,
      description: PEOPLE[0].bio,
    },
  }),
  'com.atproto.repo.listRecords': () => ({records: []}),
  'app.bsky.actor.getPreferences': preferences,
  'app.bsky.actor.putPreferences': () => ({}),
  'app.bsky.actor.getProfile': url =>
    profileDetailed(personIndex(url.searchParams.get('actor'))),
  'app.bsky.actor.getProfiles': url => ({
    profiles: url.searchParams
      .getAll('actors')
      .map(a => profileDetailed(personIndex(a))),
  }),
  'app.bsky.actor.searchActors': () => ({actors: others()}),
  'app.bsky.actor.searchActorsTypeahead': () => ({actors: others()}),
  'app.bsky.actor.getSuggestions': () => ({actors: others()}),
  'app.bsky.feed.getTimeline': () => ({feed: feedItems()}),
  'app.bsky.feed.getFeed': () => ({feed: feedItems()}),
  'app.bsky.feed.getAuthorFeed': url => {
    const i = PEOPLE.findIndex(
      p =>
        p.did === url.searchParams.get('actor') ||
        p.handle === url.searchParams.get('actor'),
    )
    return {
      feed: POSTS.map((p, idx) => ({p, idx}))
        .filter(({p}) => i < 0 || p.by === i)
        .map(({idx}) => ({post: postView(idx)})),
    }
  },
  'app.bsky.feed.getActorLikes': () => ({feed: feedItems().slice(0, 4)}),
  'app.bsky.feed.getFeedGenerator': () => ({
    view: generator(),
    isOnline: true,
    isValid: true,
  }),
  'app.bsky.feed.getFeedGenerators': () => ({feeds: [generator()]}),
  'app.bsky.feed.getSuggestedFeeds': () => ({feeds: [generator()]}),
  'app.bsky.feed.getPosts': url => {
    const uris = url.searchParams.getAll('uris')
    const idxs = POSTS.map((_p, i) => i).filter(i => uris.includes(postUri(i)))
    return {posts: (idxs.length ? idxs : [0]).map(postView)}
  },
  'app.bsky.feed.getPostThread': url => {
    const uri = url.searchParams.get('uri') ?? ''
    const idx = Math.max(
      0,
      POSTS.findIndex((_p, i) => postUri(i) === uri),
    )
    return {
      thread: {
        $type: 'app.bsky.feed.defs#threadViewPost',
        post: postView(idx),
        replies: [],
      },
    }
  },
  'app.bsky.feed.getLikes': () => ({likes: []}),
  'app.bsky.feed.getRepostedBy': () => ({repostedBy: []}),
  'app.bsky.feed.getQuotes': () => ({posts: []}),
  'app.bsky.feed.searchPosts': () => ({
    posts: POSTS.map((_p, i) => postView(i)),
  }),
  'app.bsky.graph.getFollows': () => ({
    subject: profileBasic(0),
    follows: others(),
  }),
  'app.bsky.graph.getFollowers': () => ({
    subject: profileBasic(0),
    followers: others(),
  }),
  'app.bsky.graph.getKnownFollowers': () => ({
    subject: profileBasic(0),
    followers: [],
  }),
  'app.bsky.graph.getRelationships': () => ({relationships: []}),
  'app.bsky.graph.getLists': () => ({lists: []}),
  'app.bsky.graph.getMutes': () => ({mutes: []}),
  'app.bsky.graph.getBlocks': () => ({blocks: []}),
  'app.bsky.graph.getActorStarterPacks': () => ({starterPacks: []}),
  'app.bsky.notification.listNotifications': () => ({
    notifications: notifications(),
    seenAt: iso(1),
  }),
  'app.bsky.notification.getUnreadCount': () => ({count: 2}),
  'app.bsky.notification.updateSeen': () => ({}),
  'app.bsky.notification.registerPush': () => ({}),
  'app.bsky.notification.putPreferences': () => ({}),
  'app.bsky.notification.listActivitySubscriptions': () => ({
    subscriptions: [],
  }),
  'app.bsky.labeler.getServices': () => ({views: []}),
  'app.bsky.unspecced.getTrendingTopics': () => ({
    topics: [
      {topic: 'Liquid', link: '/search?q=Liquid'},
      {topic: 'Design', link: '/search?q=Design'},
      {topic: 'Reels', link: '/search?q=Reels'},
    ],
    suggested: [],
  }),
  'app.bsky.unspecced.getSuggestedUsers': () => ({actors: others()}),
  'app.bsky.unspecced.getPopularFeedGenerators': () => ({
    feeds: [generator()],
  }),
  'chat.bsky.convo.listConvos': () => ({convos: []}),
  'chat.bsky.convo.getLog': () => ({logs: []}),
}

/**
 * Answers a request locally when it belongs to the demo account, or returns
 * `undefined` so the caller sends it to the real network.
 */
export async function handleDemoRequest(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response | undefined> {
  let req: Request
  try {
    req = new Request(input, init)
  } catch {
    return undefined
  }
  const url = new URL(req.url)
  const marker = '/xrpc/'
  const at = url.pathname.indexOf(marker)
  if (at < 0) return undefined
  const nsid = url.pathname.slice(at + marker.length)

  if (nsid === 'com.atproto.server.createSession') {
    let body: Json = {}
    try {
      body = JSON.parse(await req.text()) as Json
    } catch {
      return undefined
    }
    const id = (typeof body.identifier === 'string' ? body.identifier : '')
      .trim()
      .toLowerCase()
      .replace(/^@/, '')
    if (
      id !== DEMO_LOGIN.username &&
      !id.startsWith(`${DEMO_LOGIN.username}.`)
    ) {
      return undefined
    }
    if (body.password !== DEMO_LOGIN.password) {
      return json(
        {
          error: 'AuthenticationRequired',
          message: 'Invalid identifier or password',
        },
        401,
      )
    }
    return json(session())
  }

  if (!isDemoToken(req.headers.get('authorization'))) return undefined

  let body: Json = {}
  if (req.method === 'POST') {
    try {
      const text = await req.text()
      body = text ? (JSON.parse(text) as Json) : {}
    } catch {
      body = {}
    }
  }
  const handler = HANDLERS[nsid]
  /*
   * An unknown call from a demo session gets an empty, successful answer so
   * the screen stays alive instead of surfacing a network error.
   */
  return json(handler ? handler(url, body) : {})
}
