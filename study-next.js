// Guided Next.js 16 examples. File fragments illustrate framework boundaries.
// The trace uses local inputs, without a Next server or a deployed application.
const nextStudyExamples = {
  routers: {
    aim:'Move /books/7 without changing the public link. Identify the part that requires browser JavaScript.',
    why:'Imagine a public catalog with a private bookmark button. Keep database access inside the server data layer. Pass the ID and the display title across the boundary. An App Router Client Component can contribute HTML on the initial load and hydrate for interaction in the browser.',
    code:`// Before · pages/books/[id].tsx
export async function getServerSideProps({ params }) {
  return { props: { title: await titleFor(params.id) } }
}
// After · app/books/[id]/page.tsx
import Bookmark from './Bookmark'
export default async function Page({ params }) {
  const { id } = await params
  return <><h1>{await titleFor(id)}</h1><Bookmark id={id}/></>
}
// Bookmark.tsx begins with 'use client' and handles clicks`,
    output:'For book 7, titleFor returns Orbit. Both versions display Orbit. The migrated page passes "7" to Bookmark.',
    options:['App Router · initial request','Pages Router · initial request'],
    lanes:['Server work','Browser receives','Interactive code'],
    frames(pages) {
      return pages ? [
        [1,'A request matches the previous page file. Assume the original page renders its title prop.','id = 7','Waiting','Page component'],
        [2,'The server runs the data loader for this request.','Read catalog','Waiting','Page component'],
        [3,'Next renders the page and supplies the serialized props for hydration.','Title = Orbit','HTML and page props','Hydrate page']
      ] : [
        [5,'The page file replaces the old URL owner. Assume request-time rendering for this visit.','Match /books/7','Waiting','Bookmark'],
        [8,'Resolve dynamic params on the server. The imported button is the client boundary.','id = 7','Waiting','Bookmark'],
        [9,'The title stays in the server component tree. The client receives rendered HTML, the component payload and code for interaction.','Title = Orbit','Heading and button','Hydrate button']
      ];
    },
    compare:[['Pages Router','Page-level loaders and a page component. Existing pages can migrate one URL at a time.'],['App Router','Nested layouts and Server Components. Put browser events and state inside client boundaries.']],
    mistake:'Moving the entire page behind use client pulls its imports into the client graph. Keep the data access module server-only and move the directive to Bookmark.',
    interview:['Does an async page guarantee fresh data per request?','No. Rendering and caching depend on the APIs used and the cache configuration. This example assumes titleFor reads current data at request time.'],
    task:['Migrate pages/authors/[id].tsx and keep a Follow click handler.','Separate reading the author from handling the click.','Create app/authors/[id]/page.tsx, await params, fetch the public profile on the server and render a client Follow button with the ID. Remove the old route.'],
    source:'https://nextjs.org/docs/app/guides/migrating/app-router-migration'
  },
  lifetime: {
    aim:'Predict which input keeps the draft “orbit” after a same-layout link click.',
    why:'A search box that survives moving between books belongs in a shared layout. A note box that should start empty for each book can live under a template. Assume uncontrolled inputs with no external persistence and navigation using Link.',
    code:`// app/books/layout.tsx
export default function Layout({ children }) {
  return <><input aria-label="Search"/>{children}</>
}
// app/books/template.tsx
export default function Template({ children }) {
  return <><input aria-label="Note"/>{children}</>
}
// app/books/[id]/page.tsx renders the selected book`,
    output:'Moving from /books/7 to /books/8 keeps Search and clears Note.',
    options:['Change book · /books/8','Change query · /books/7?tab=info','Full reload · /books/8'],
    lanes:['Navigation','Search','Note'],
    frames(i) {
      const reload=i===2, query=i===1;
      return [
        [3,'On /books/7 the shared layout wraps the template.','Book 7','Empty','Empty'],
        [7,'Type into both fields. Neither value is saved outside this tree.','Book 7','orbit','orbit'],
        [3,reload?'A new document starts with new DOM nodes. Assume no browser form restoration.':'The shared layout stays mounted during this navigation.',reload?'New document':'Same document',reload?'Empty':'orbit',reload?'Empty':'orbit'],
        [7,query?'The book segment stays 7. A query string alone does not remount this template.':reload?'The new document mounts both inputs.':'The child segment changes from 7 to 8. The keyed template mounts a new input.',query?'Book 7 · info':'Book 8',reload?'Empty':'orbit',query?'orbit':'Empty']
      ];
    },
    compare:[['Client navigation','A single-page transition can reuse shared UI and replace just a branch.'],['Document navigation','A multi-page transition starts another document. Durable drafts need storage independent of component identity.']],
    mistake:'A template higher up the tree can keep its key across a deeper change. Inspect the segment it wraps before relying on a reset.',
    interview:['Why does a layout effect run again in a remounted note editor?','The old editor unmounts and its effects clean up. The new editor mounts with a fresh lifetime even if its type is unchanged.'],
    task:['Keep Note across book changes but reset only a rating widget.','Scope the reset to the smallest useful subtree.','Place Note alongside Search in the shared layout and give Rating the book ID as a key inside the page.'],
    source:'https://nextjs.org/docs/app/api-reference/file-conventions/template'
  },
  slots: {
    aim:'Compare following a photo link inside the gallery with opening that same URL from a message.',
    why:'A gallery should keep its scroll position while a visitor inspects a photo. Someone opening a shared link needs a complete standalone page. In this file tree, (.) matches photo at the same route level because @modal is a slot.',
    code:`// app/layout.tsx
export default function Root({ children, modal }) {
  return <html><body>{children}{modal}</body></html>
}
// app/page.tsx links to /photo/7 with next/link
// app/photo/[id]/page.tsx renders the full photo
// app/@modal/(.)photo/[id]/page.tsx renders a dialog
// app/@modal/default.tsx
export default function Empty() { return null }`,
    output:'Following the link from the gallery opens photo 7 over the feed. Reloading /photo/7 displays the standalone photo.',
    options:['Gallery link','Open shared URL','Refresh while dialog is open'],
    lanes:['Address','Children','Modal slot'],
    frames(i) {
      const direct=i===1;
      const result=[
        [3,direct?'Start a new document without a previous gallery tree.':'Render the gallery with the named slot next to the implicit children slot.',direct?'/photo/7':'/',direct?'Resolving':'Gallery','Empty'],
        [direct?6:5,direct?'Match the public photo page directly.':'Follow Link while the gallery remains mounted.','/photo/7',direct?'Photo 7':'Gallery','Resolving'],
        [direct?9:7,direct?'The unmatched named slot uses its default.':'The intercepted route can show a dialog without losing the gallery.','/photo/7',direct?'Photo 7':'Gallery',direct?'Empty':'Photo 7']
      ];
      if(i===2) result.push([6,'Reload loses the soft-navigation context. The default returns null beside the full page.','/photo/7','Photo 7','Empty']);
      return result;
    },
    compare:[['Parallel slot','The layout can render more than one branch. A default provides a fallback on a hard load.'],['Interception','A contextual route can replace the presentation of a destination during soft navigation.']],
    mistake:'A retained slot may stay visible after unrelated client navigation. Provide a matching route returning null for destinations that should close it. Also implement focus return and Escape in the dialog.',
    interview:['Why would (..)photo be wrong here?','It moves one route segment up. Slot folders do not add a route segment, so photo is already at the same level.'],
    task:['Design a shareable product preview at /product/8.','Keep a public page outside the slot.','Create product/[id]/page.tsx and @modal/(.)product/[id]/page.tsx under app. Render the slot, define its default and test Link, Back and refresh.'],
    source:'https://nextjs.org/docs/app/api-reference/file-conventions/intercepting-routes'
  },
  handlers: {
    aim:'Trace GET /api/books?id=7 through method dispatch, validation and a lookup. Change one input at a time.',
    why:'A mobile client needs a small JSON endpoint. Use a Route Handler for that HTTP contract. A Server Component in the same application can call the shared data layer directly. This example uses a public in-memory fixture and a request-dependent query.',
    code:`// app/api/books/route.js
const books = new Map([["7", "Orbit"]])
export function GET(request) {
  const id = new URL(request.url).searchParams.get("id")
  if (!id || !/^[1-9][0-9]*$/.test(id))
    return Response.json({ error: "Invalid ID" }, { status: 400 })
  if (!books.has(id))
    return Response.json({ error: "Unknown book" }, { status: 404 })
  return Response.json({ title: books.get(id) })
}`,
    output:'GET /api/books?id=7 → 200 {"title":"Orbit"}',
    options:['GET · id=7','GET · id=7x','GET · id=8','POST · id=7'],
    lanes:['HTTP method','Lookup','Response'],
    frames(i) {
      const method=i===3?'POST':'GET', id=['7','7x','8','7'][i];
      const steps=[
        [1,'Resolve the URL path before inspecting the query string.',method,'None','Pending'],
        [3,i===3?'The file has no POST export.':'The GET export receives a Web Request.',method,'None',i===3?'No handler':'Pending']
      ];
      if(i===3) return [...steps,[3,'Next handles the method error without calling GET.',method,'None','405']];
      steps.push([5,'The entire string must be a positive decimal ID without leading zeros.',method,'id = '+id,'Pending']);
      if(i===1) return [...steps,[6,'Reject the bad input before reading the fixture.',method,'Skipped','400']];
      steps.push([7,'A well-formed ID can still name a missing resource.',method,i===2?'Miss':'Hit','Pending']);
      return [...steps,[i===2?8:9,i===2?'Report the missing book.':'Serialize the matching title as JSON.',method,i===2?'Miss':'Orbit',i===2?'404':'200']];
    },
    compare:[['400','Fix the query syntax before retrying.'],['404','The syntax is valid but the resource is absent.'],['405','Use a supported method for this resource.']],
    mistake:'parseInt("7x") gives 7. Validate the whole identifier before interpreting it. Keep page.tsx and route.js for different paths.',
    interview:['Does exporting GET mean all its responses are automatically cached?','No. This handler reads request.url. Treat it as request-time work and choose caching deliberately for data that can be shared.'],
    task:['Return the same invalid-input response for duplicate id parameters.','URLSearchParams.get returns just the first value.','Use getAll("id"), require exactly one value, then apply the existing format check. Test ?id=7&id=8.'],
    source:'https://nextjs.org/docs/app/getting-started/route-handlers'
  },
  freshness: {
    aim:'Follow a title edit from Orbit to Eclipse. Compare the first and second reads after the same committed mutation.',
    why:'Assume Next.js 16 with cacheComponents enabled, a warm public catalog entry and a successful database commit. A Server Component form with action={rename} can submit before client JavaScript loads. An action still needs server-side authorization and validation for each call.',
    code:`import { cacheTag, updateTag, revalidateTag } from 'next/cache'
async function readBook() {
  'use cache'
  cacheTag('book:7')
  return db.books.get('7')
}
async function rename(formData) {
  'use server'
  await requireEditor('7')
  await db.books.rename('7', validTitle(formData.get('title')))
  updateTag('book:7')
  // Alternative to line 11 for eventual freshness
  // revalidateTag('book:7', 'max')
}`,
    output:'After updateTag the next read waits, then returns Eclipse. With max a stale Orbit can appear while the refresh runs.',
    options:['Action · updateTag','Action · revalidateTag with max','Authorization denied'],
    lanes:['Database','Tagged entry','Reader'],
    frames(i) {
      const stale=i===1;
      const steps=[
        [4,'A prior visit associated the cached book with a tag.','Orbit','Orbit','Orbit'],
        [9,'Check the current actor on the server, even for a hidden form.','Orbit','Orbit','Waiting']
      ];
      if(i===2) return [...steps,[9,'The guard rejects this call. No write or invalidation runs.','Orbit','Orbit','Denied']];
      return [...steps,
        [10,'Commit the edit before changing what the cache can serve.','Eclipse','Orbit','Waiting'],
        [stale?13:11,stale?'Mark the entry stale. The next visit triggers work.':'Expire the entry so the next read waits.','Eclipse',stale?'Stale':'Expired','Waiting'],
        [5,stale?'A visit can use the previous title during the refresh.':'The next read blocks on the new database value.','Eclipse','Refreshing',stale?'Orbit':'Waiting'],
        [5,'After a successful refill, another read sees the new title.','Eclipse','Eclipse','Eclipse']
      ];
    },
    compare:[['updateTag','Server Actions only. Useful for read-your-own-writes.'],['revalidateTag with max','Server Functions and Route Handlers can mark data stale for a later background refresh.']],
    mistake:'Invalidating before the write finishes can refill an entry with old data. Check the commit result and cover all affected tags, including indexes.',
    interview:['Can a webhook use updateTag in a Route Handler?','No. Choose revalidateTag with a suitable expiration profile in that handler. Verify the webhook before changing any cache state.'],
    task:['The home page lists every book. Its cached list still shows Orbit.','A book entry and a list may use different tags.','Tag the list with books and expire both book:7 and books after the successful action. Test each read separately.'],
    source:'https://nextjs.org/docs/app/getting-started/revalidating'
  },
  stream: {
    aim:'Compare the time to the heading with the time to the final seat count. The sliders model one network delay and a server read in milliseconds.',
    why:'The catalog heading is shared, while seat availability is checked at request time. With Cache Components enabled, Next can prerender the shell and stream the dynamic section later. Compare a separate request-rendered page that awaits the same data before returning any UI. The model ignores network buffering, hydration and paint costs.',
    code:`import { Suspense } from 'react'
import { connection } from 'next/server'
async function Seats() {
  await connection()
  const count = await remainingSeats()
  return <p>{count} available</p>
}
export default function Page() {
  return <><h1>Workshops</h1>
    <Suspense fallback={<p>Checking…</p>}>
      <Seats />
    </Suspense></>
}`,
    output:'At 80 ms network and 120 ms server delay, the shell arrives at 80 ms and the count at 200 ms in this model.',
    options:['Stream a prerendered shell','Block the whole response','Stream through a buffering proxy'],
    delays:true,
    lanes:['Time','Server','Visible result'],
    frames(i,network=80,server=120) {
      const end=(network+server)+' ms', first=network+' ms';
      return [
        [9,i===1?'In the comparison version, the parent waits for the read before returning the heading.':'The heading and fallback are available in the shell.', '0 ms',i===1?'Parent waits':'Send shell','Waiting'],
        [4,'The seat region needs a real request. Begin the availability check.','0 ms','Read seats','Waiting'],
        [10,['The first chunk includes a placeholder.','No boundary is available while the parent waits.','The proxy holds the shell until the response ends.'][i],first,'Response in progress',i?'Waiting':'Workshops · Checking…'],
        [6,'The count reaches the visitor after the read and network delay.',end,'Done','Workshops · 3 available']
      ];
    },
    compare:[['Narrow Suspense boundary','An independent region can appear later while the page stays useful.'],['Whole-page wait','A single response can be simpler if all the content must appear together.'],['loading.tsx','A route segment can provide a fallback around its page and children.']],
    mistake:'Calling the slow function above the boundary delays the fallback too. Move the await inside Seats. Check proxy buffering if streaming works only in development.',
    interview:['Will a fallback handle a failed read?','Suspense handles pending work. Plan a separate error boundary for unexpected failures and an explicit empty state for a successful zero.'],
    task:['Model a 300 ms read with 50 ms network delay. Compare buffered and unbuffered delivery.','Watch when the heading first becomes visible.','Unbuffered delivery shows the heading at 50 ms. Both paths finish at 350 ms, when the buffered heading first appears.'],
    source:'https://nextjs.org/docs/app/getting-started/fetching-data'
  },
  locales: {
    aim:'Build a title and language links for a bilingual book catalog. Try a locale the application does not support.',
    why:'A shared URL should open the intended language even when the visitor has another browser preference. Match route parameters against a dictionary and use the same language decision for the page body, the root html lang attribute and search metadata.',
    code:`// app/[lang]/books/page.js
import { notFound } from 'next/navigation'
const labels = { en: "Books", hi: "किताबें" }
const links = {
  en: "https://example.org/en/books",
  hi: "https://example.org/hi/books"
}
export async function generateMetadata({ params }) {
  const { lang } = await params
  if (!Object.hasOwn(labels, lang)) notFound()
  return {
    title: labels[lang],
    alternates: { canonical: links[lang], languages: links }
  }
}`,
    output:'For /hi/books the title is किताबें, the canonical URL ends in /hi/books and the alternatives include en and hi.',
    options:['/hi/books','/en/books','/fr/books'],
    lanes:['Language','Title','Canonical path'],
    frames(i) {
      const lang=['hi','en','fr'][i], title=['किताबें','Books'][i];
      const steps=[
        [9,'Read the locale supplied by the dynamic segment.',lang,'Pending','Pending'],
        [10,'Check for an own key before reading either dictionary.',lang,title?'Supported':'Unsupported','Pending']
      ];
      if(!title) return [...steps,[10,'Stop here and use the not-found UI. Do the same in the page component.',lang,'Not found','None']];
      return [...steps,[12,'Select the same language as the page body.',lang,title,'Pending'],
        [13,'Emit self-canonical metadata and both language links.',lang,title,'/'+lang+'/books']];
    },
    compare:[['Canonical','Identifies the preferred URL for a version of this content.'],['Language alternates','Connect equivalent translations for search engines. They do not translate content or guarantee ranking.']],
    mistake:'Do not read arbitrary file paths from the locale. Use an allowlist and include only translations that actually exist.',
    interview:['Why use absolute links here?','These stand alone. To use relative metadata links instead, supply a suitable metadataBase in the root layout.'],
    task:['Add a Marathi edition with the title पुस्तके.','Make the two dictionaries agree.','Add mr to labels and the absolute /mr/books URL to links, provide the translated page and confirm all three pages list every edition.'],
    source:'https://nextjs.org/docs/app/api-reference/functions/generate-metadata'
  },
  assets: {
    aim:'Estimate the pixel width needed for a responsive cover photo. Compare two device densities and a misleading sizes hint.',
    why:'Assume CSS displays the photo at full viewport width up to 640 px and half width above it. Explicit dimensions describe the intrinsic aspect ratio. The browser can reserve height before the image downloads. The local font file is bundled from the project at build time.',
    code:`import Image from 'next/image'
import localFont from 'next/font/local'
const heading = localFont({ src: './heading.woff2' })
export default function Cover() {
  return <section>
    <h1 className={heading.className}>Night sky</h1>
    <Image src="/sky.jpg" alt="Moon above the ridge"
      width={1600} height={900} className="cover"
      sizes="(max-width: 640px) 100vw, 50vw" />
  </section>
}
// CSS  .cover { width: 50vw; height: auto }
// @media (max-width: 640px) { .cover { width: 100vw } }`,
    output:'At 1200 CSS pixels and 1× density, the target is 600 source pixels. The selected candidate depends on the browser and available files.',
    options:['Desktop · 1200 px at 1×','Phone · 400 px at 2×','Desktop · wrong 100vw hint'],
    lanes:['CSS width','Density','Estimated target'],
    frames(i) {
      const width=i===1?400:600, density=i===1?2:1, hint=i===2?1200:width;
      return [
        [3,'The build prepares the local font. Inspect its actual transfer separately from the photo.','Pending',density+'×','Pending'],
        [8,'The 16 to 9 ratio reserves height according to the CSS width.',width+' px',density+'×','Pending'],
        [9,i===2?'A hypothetical 100vw hint overstates the slot width.':'Read the first matching size and multiply by device density.',width+' px',density+'×',hint*density+' px']
      ];
    },
    compare:[['Correct sizes','Gives the browser an estimate before it finishes layout.'],['Oversized hint','Can cause a larger download even if CSS later shrinks the image.'],['Local font','Served from the app. Limit variants and test fallback metrics to reduce shifts.']],
    mistake:'Changing sizes alone does not set layout width. Update the CSS as well and check currentSrc and the Network panel at more than one screen density.',
    interview:['Does a 600 px target imply a 600 px file?','No. The browser chooses among advertised candidates and can account for density, caching and network conditions.'],
    task:['Estimate the target for a 900 px viewport at 2×.','Use the desktop branch.','The slot is 450 CSS pixels, so aim for about 900 source pixels.'],
    source:'https://nextjs.org/docs/app/api-reference/components/image'
  },
  runtime: {
    aim:'Promote one build from preview to production. Find which of two public labels changes at request time.',
    why:'The browser bundle contains a build label. A dynamic Node.js handler reads a separate public region setting. Both values are safe to display in this example. Never expose secrets through a client prefix or serialize them into an HTTP response.',
    code:`// Client module
const label = process.env.NEXT_PUBLIC_LABEL
// app/api/region/route.js · separate file
import { connection } from 'next/server'
export async function GET() {
  await connection()
  const region = process.env.DISPLAY_REGION
  return Response.json({ region })
}`,
    output:'Build with label preview. Deploy the same files with label live and region west. The browser still shows preview. GET returns {"region":"west"}.',
    options:['Promote the same build','Rebuild in production','Serve a static export only'],
    lanes:['Build label','Runtime','Region endpoint'],
    frames(i) {
      const label=i===1?'live':'preview';
      return [
        [2,'Next substitutes the public value while building the client bundle.',label,'Build','None'],
        [6,i===2?'A request-time handler needs a server. This route is incompatible with a static-only export.':'The server waits for a request before reading the variable.',label,i===2?'Static only':'Node.js',i===2?'Unsupported':'Waiting'],
        [i===2?3:8,i===2?'Host this endpoint separately or supply a build-time value if it is truly constant.':'Return just the allowlisted public field. The existing browser bundle stays unchanged.',label,i===2?'No server':'Node.js',i===2?'Unavailable':'west']
      ];
    },
    compare:[['Node.js runtime','Default server runtime. Check hosting limits even when Node APIs are present.'],['Edge runtime','A smaller API surface. Check dependencies for native Node modules and file access before choosing it.'],['Static host','Can deliver prebuilt assets. Request-dependent server logic needs another runtime.']],
    mistake:'A dynamic lookup such as process.env[name] is not inlined like a direct NEXT_PUBLIC_ reference. Use direct references for intentional build constants.',
    interview:['Can a package that depends on the Node filesystem move to Edge unchanged?','Do not assume that. Select Node.js or replace file access with a compatible dependency and test on the target host.'],
    task:['Design a public region badge for the same bundle in two regions.','The region is a runtime value.','Read DISPLAY_REGION on the server and expose only a validated name to the badge. Test both hosts with the same asset hash.'],
    source:'https://nextjs.org/docs/app/guides/environment-variables'
  }
};
