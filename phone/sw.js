const RELEASE = {"id":"0.22.0-80-r1","entry":"/phone/releases/0.22.0-80-r1/index.html","files":{"/phone/releases/0.22.0-80-r1/index.html":"b0c2fddf8abeb131b9d1f233c8d3969f0b9c63c96665e5902e5ff5945b0924de","/phone/releases/0.22.0-80-r1/manifest.webmanifest":"64b7c7709540597f1bab08ab5fb8d25889a6b7f1fa4847bf6c7b5ff42d54ce40","/phone/releases/0.22.0-80-r1/grima-mark.png":"bcfeb69e1070ee9793637d1a9e407b75ed0ea76733171678cf5a88eeb6097ef0","/phone/releases/0.22.0-80-r1/licenses/Vibe-LICENSE.txt":"30d26b5b70187611accccc4afddb8eb13ee32d85cdc85b4f77103b86a2dfc056","/phone/releases/0.22.0-80-r1/licenses/Third-party-LICENSES.txt":"a22ae50c95465d5a7044867365ed05bd121e57d54f84e07ef886a7d7b5412e78","/phone/releases/0.22.0-80-r1/wasm/handoff_wasm.js":"e5e5a54b1c27158743ce372e0e8b32f11aa7f45d1659e2b4a9bb125fdb660e49","/phone/releases/0.22.0-80-r1/wasm/handoff_wasm_bg.wasm":"9b1013e6df9d4bd0b6d44ad7551c3ca636879e3e93c61695c675ab441bcbbdb4","/phone/releases/0.22.0-80-r1/icons/apple-touch-icon.png":"a16d5b385c64ed167e8e6b3ce4e070c347877053dde82e22d28bd35be8194531","/phone/releases/0.22.0-80-r1/icons/icon-192.png":"2df42c61e0e7e79c4ddd092dee1e903394e394c88cb0c02e8fde498ba687b3b5","/phone/releases/0.22.0-80-r1/icons/icon-maskable-512.png":"d71bccb3f77f88e11babca3271e72f066069b400d14ad22bb67bb5725d24a630","/phone/releases/0.22.0-80-r1/icons/icon-512.png":"d71bccb3f77f88e11babca3271e72f066069b400d14ad22bb67bb5725d24a630","/phone/releases/0.22.0-80-r1/assets/inter-greek-wght-normal-CkhJZR-_.woff2":"1be3448e292fbf05ffe176fe1e43f135013d50b1e7d324ad1a558f623d3bb6f6","/phone/releases/0.22.0-80-r1/assets/inter-cyrillic-ext-wght-normal-BOeWTOD4.woff2":"ca157063339ac4ad418f214f3abfed119b0798ab4d377386ce5c9e5a7a435ebd","/phone/releases/0.22.0-80-r1/assets/inter-vietnamese-wght-normal-CBcvBZtf.woff2":"5c66f9e07e90c6d4ac4922cc68d60de26c17b1858e677fb5e603fce3952b3ff2","/phone/releases/0.22.0-80-r1/assets/index-DJcaJtoY.js":"76208b97db872c4f2a95f299fefd5e4d6300228cccc87840d544e6d27abe0369","/phone/releases/0.22.0-80-r1/assets/inter-cyrillic-wght-normal-DqGufNeO.woff2":"71d5ee93cc1e9f1d520a3a8b66456de18c7879d8df09d57fcd2eaff75fef0075","/phone/releases/0.22.0-80-r1/assets/index-BrIoOl17.css":"874f5d432d00364e3b1757349b60fda3e7f1a2b815b539bcc4cfb651a3614f82","/phone/releases/0.22.0-80-r1/assets/inter-latin-ext-wght-normal-DO1Apj_S.woff2":"34b9c504cab7a73e37b746343a449132e56cf7b5481af2cb81dc74dcff25c956","/phone/releases/0.22.0-80-r1/assets/inter-latin-wght-normal-Dx4kXJAl.woff2":"3100e775e8616cd2611beecfa23a4263d7037586789b43f035236a2e6fbd4c62","/phone/releases/0.22.0-80-r1/assets/inter-greek-ext-wght-normal-DlzME5K_.woff2":"6e9e020a25f9b56d418f2c085b1d3c09725a4da23fe693a5b463064606732190","/phone/manifest.webmanifest":"64b7c7709540597f1bab08ab5fb8d25889a6b7f1fa4847bf6c7b5ff42d54ce40"}}
const CACHE = `grima-phone-${RELEASE.id}`
const BASE = new URL('./', self.location).href
const absolute = path => new URL(path, self.location.origin).href
const ENTRY = absolute(RELEASE.entry)
const FILES = Object.fromEntries(Object.entries(RELEASE.files).map(([path, hash]) => [absolute(path), hash]))

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const responses = await Promise.all(Object.entries(FILES).map(async ([url, hash]) => {
      const response = await fetch(url, { cache: 'no-store', redirect: 'error' })
      if (!response.ok) throw new Error(`Missing phone asset: ${url}`)
      const digest = await crypto.subtle.digest('SHA-256', await response.clone().arrayBuffer())
      const actual = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('')
      if (actual !== hash) throw new Error(`Phone asset integrity: ${url}`)
      return [url, response]
    }))
    const cache = await caches.open(CACHE)
    await Promise.all(responses.map(([url, response]) => cache.put(url, response)))
  })())
})

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(BASE)) return
  const url = new URL(request.url)
  const entryNavigation = request.mode === 'navigate' && (url.pathname === new URL(BASE).pathname || url.pathname === new URL('index.html', BASE).pathname)
  event.respondWith((async () => {
    const cache = await caches.open(CACHE)
    if (entryNavigation) return await cache.match(ENTRY) || Response.error()
    const hit = await cache.match(request) || await caches.match(request)
    return hit || fetch(request)
  })())
})
