# How the Oblicum web course catalog works

The [web learning path](https://oblicum.com/training/courses?path=web) shows 13 courses. The browser builds the page from a course collection and a path definition. The path supplies both the heading and the order of the recommended courses. PostgreSQL for Developers appears in the web path, so filtering only by the Web ecosystem would produce a different catalog.

## From URL to course list

1. A direct HTTP GET for the supplied address returned status 404 with a 3,269-byte HTML document that loads the application. A browser visiting that same address rendered the title “I build for the web · Oblicum Training” and the course list. A status-only link checker would classify this working browser route as broken.
2. The SvelteKit [application entry](https://oblicum.com/_app/immutable/entry/app.D-ka9w2w.js) maps `/training/courses` to page node 9 and defines a separate `/training/courses/[slug]` route for course details.
3. The [catalog module](https://oblicum.com/_app/immutable/nodes/9.Dy_OqvK7.js) reads `path`, `eco`, `level`, and `q` from the URL. For a recognized path, it looks up each recommended course by slug and sorts the matches by their position in the path’s sequence. The second list contains courses tagged with that path whose slugs are absent from the sequence. The displayed count sums the two filtered lists.
4. Ecosystem and level are exact filters. Search trims the input, lowercases it, and splits it on whitespace. Every word must appear somewhere in the combined title, subtitle, summary, tags, audience, and exam text. Words can occur in different fields and in any order. Typing filters the displayed results immediately and updates `q` in the URL after a 250 ms pause.
5. Changing a filter preserves the other parameters and replaces the current history entry. The clear-filters action returns to `/training/courses`, clearing the selected path as well. With no recognized path the component groups matches by ecosystem and omits empty groups.

## Verified web path

| Section | Course in display order | Days | Level |
| --- | --- | ---: | --- |
| Recommended | Modern Web Development | 5 | Intermediate |
| Recommended | TypeScript | 3 | Intermediate |
| Recommended | React (including Next.js) | 5 | Intermediate |
| Recommended | React Advanced | 3 | Advanced |
| Recommended | Modern Angular with Signals | 4 | Intermediate |
| Recommended | Vue, Pinia and Router | 4 | Intermediate |
| Recommended | Svelte and SvelteKit | 3 | Intermediate |
| Recommended | Node.js | 4 | Intermediate |
| Recommended | PostgreSQL for Developers (in development) | 3 | Intermediate |
| Also for this path | Advanced Angular with Signals | 3 | Advanced |
| Also for this path | SolidJS (new) | 4 | Intermediate |
| Also for this path | Lit and Web Components (new) | 5 | Intermediate |
| Also for this path | Angular, React, Vue or Svelte? | ½ | Beginner |

Selecting **Advanced** in the browser preserved the web path, added `level=advanced`, and reduced the count from 13 to 2. The two advanced entries in the inventory are React Advanced and Advanced Angular with Signals. [Filtered catalog](https://oblicum.com/training/courses?path=web&level=advanced)
