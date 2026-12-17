# Full-stack roadmap comparison

Compared with [023fc52](https://github.com/pathanjafar/OBLICUM/commit/023fc52ff395c920797d6546695a0e30a2df7e2b), the version on main before adding this map. The baseline contains 33 courses, 330 lessons and 553 exercises.

Open **Knowledge Tree → Full-stack map**. Choose the root to see the recommended study order or follow an AI application from its interface through the API, data, tools and deployment. Use the outline for long lists. Search for `useEffect`, open **API fetching** and follow **REST API** into the backend branch.

## Coverage

The [item-by-item comparison](full-stack-map-comparison.csv) lists 543 entries from the detailed roadmap. Matching was based on content and context, so a link can point to a lesson with a different title. The 308 linked or expanded entries use 216 distinct existing lesson and exercise records. Each link resolves to its original course at runtime.

- **Linked** uses the existing explanation and links to the source material.
- **Expanded** adds a focused explanation with links to relevant existing material.
- **New note** supplies an explanation where no sufficiently close dedicated record was identified. The concept may still be mentioned elsewhere in a broader lesson.

| # | Category | Linked | Expanded | New note | Entries |
|---:|---|---:|---:|---:|---:|
| 1 | Internet and Web Fundamentals | 5 | 8 | 2 | 15 |
| 2 | JavaScript and TypeScript | 29 | 8 | 0 | 37 |
| 3 | Data Structures and Algorithms | 11 | 3 | 0 | 14 |
| 4 | Git and Version Control | 4 | 1 | 7 | 12 |
| 5 | HTML, CSS and UI Development | 9 | 3 | 3 | 15 |
| 6 | React.js | 18 | 13 | 1 | 32 |
| 7 | Next.js | 9 | 10 | 1 | 20 |
| 8 | Rendering Strategies | 1 | 7 | 3 | 11 |
| 9 | Three.js and Interactive Development | 1 | 4 | 17 | 22 |
| 10 | State Management | 5 | 4 | 6 | 15 |
| 11 | Node.js | 15 | 4 | 2 | 21 |
| 12 | Express.js | 5 | 9 | 3 | 17 |
| 13 | API Development and Communication | 4 | 3 | 10 | 17 |
| 14 | Databases and Data Management | 15 | 5 | 13 | 33 |
| 15 | Authentication and Security | 3 | 6 | 9 | 18 |
| 16 | Real-Time Communication | 4 | 0 | 8 | 12 |
| 17 | System Design | 9 | 19 | 6 | 34 |
| 18 | Software Architecture and Design Patterns | 2 | 3 | 26 | 31 |
| 19 | DevOps, Cloud and Deployment | 5 | 6 | 14 | 25 |
| 20 | Testing and Performance Optimization | 4 | 11 | 10 | 25 |
| 21 | Generative AI | 1 | 7 | 28 | 36 |
| 22 | AI Agents, MCP and Automation | 2 | 3 | 19 | 24 |
| 23 | Product Development and MVP | 1 | 3 | 28 | 32 |
| 24 | Modern Web Technologies | 2 | 4 | 19 | 25 |
| | **Total** | **164** | **144** | **235** | **543** |

Counts are placements in the requested branches. There are 524 distinct case-insensitive titles in these entries. For example, WebSockets appears in both API development and real-time communication. The first explains the protocol choice and the second covers the connection lifecycle. The product and architecture meanings of MVP have separate labels.

## Additional navigation and practice

The map contains 5 phases, 24 categories and 114 topic groups. The 543 entries have 11 additional drill-down destinations from the examples and diagrams, giving 554 reviewable topics. These destinations are useState, useEffect, dependency array, cleanup function, API fetching, useRef, useContext, useMemo, useCallback, Axios and Fetch, and product idea.

Each category supplies one shared applied example, process diagram, practice prompt with an answer and interview question with an answer. Topics with linked investigations can also display their existing worked examples and challenges. Review marks are independent of course completion and exercise results. The map uses the existing browser storage and backup mechanism. It introduces no new database tables or creation controls.

## Individual topic guides

The coverage table describes the original curriculum matches. All 554 full-stack topics and the 50 additional entries under **Course topics** now have individual guides. Each guide pairs the explanation with a real-world situation, a copyable snippet and two answered interview questions. The first question walks through the example. Open the follow-up to check a design decision, trade-off or edge case. The 24 category exercises remain separate.

The snippets illustrate the relevant step of an application. They may assume imports, mounted components, database tables, mock data or an initialized service client. Product and system design examples also use queries, configuration and diagrams. The reader displays these examples without executing them.

Each real-world example has its own diagram. Select the diagram to enlarge it, use the zoom controls for a closer look and press Escape to return to the same topic. Diagram labels are searchable. The [diagram renderer](../../tree-diagrams.js) draws the examples locally as scalable SVG, including text descriptions for screen readers.

The [guide data](../../tree-topic-guides.js) uses stable topic IDs. Course entries include the course slug to disambiguate local IDs. Each diagram stores a layout name followed by the topic-specific labels. Where a topic already had a suitable snippet, the guide reads it from the original record. Personal edits take precedence. The coverage test checks that all 604 topics have distinct diagrams and examples and that the 1,208 question and answer pairs are present.

## Editorial references

The [React effect guide](https://react.dev/reference/react/useEffect) describes the setup and cleanup cycle. The [Three.js fundamentals](https://threejs.org/manual/en/fundamentals.html) explain how the scene, camera and renderer work together. The [MCP architecture guide](https://modelcontextprotocol.io/docs/learn/architecture) covers hosts, clients and servers.

The notes on browser and server protections draw on [MDN's CSP guide](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP) and OWASP guidance on [authentication](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html), [REST APIs](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html) and [file uploads](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html).

The security follow-ups use OWASP guidance on [password storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) and [CSRF prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html). The provider examples use the [OpenAI quickstart](https://platform.openai.com/docs/quickstart), [Gemini quickstart](https://ai.google.dev/gemini-api/docs/quickstart), [Claude Messages API](https://platform.claude.com/docs/en/api/typescript/messages/create), [Ollama chat API](https://docs.ollama.com/api/chat) and [AI SDK text generation guide](https://ai-sdk.dev/docs/reference/ai-sdk-core/generate-text).
