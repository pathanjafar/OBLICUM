// Local versions of the Oblicum online courses that were previously only linked
// off-site. HTML and Accessibility are browser-preview comparison lessons; React,
// TypeScript and PostgreSQL reuse the graded labs from the roadmap tracks.

// Accessibility auditor injected into previews that call auditAccessibility().
// It runs inside the sandboxed preview frame and only reads the preview DOM.
function a11yAuditPrelude() {
  return `<script>
function auditAccessibility(target) {
  const issues = [];
  const visible = el => !el.closest('[hidden],[aria-hidden="true"]');
  const nameOf = el => {
    const label = el.getAttribute('aria-label');
    if (label && label.trim()) return label.trim();
    const by = el.getAttribute('aria-labelledby');
    if (by) return by.split(/\\s+/).map(id => document.getElementById(id)?.textContent || '').join(' ').trim();
    if (el.labels && el.labels.length) return [...el.labels].map(l => l.textContent).join(' ').trim();
    const clone = el.cloneNode(true);
    clone.querySelectorAll('[aria-hidden="true"]').forEach(n => n.remove());
    clone.querySelectorAll('img[alt]').forEach(img => img.replaceWith(img.alt));
    return (clone.textContent || '').trim() || (el.getAttribute('title') || '').trim();
  };
  const rgb = value => (value.match(/[\\d.]+/g) || []).map(Number);
  const lum = ([r, g, b]) => [r, g, b].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const background = el => {
    for (let node = el; node && node.nodeType === 1; node = node.parentElement) {
      const c = rgb(getComputedStyle(node).backgroundColor);
      if (c.length >= 3 && (c.length < 4 || c[3] > 0)) return c;
    }
    return [255, 255, 255];
  };
  document.querySelectorAll('img').forEach((img, i) => { if (visible(img) && !img.hasAttribute('alt')) issues.push('Image ' + (i + 1) + ' has no alt attribute.'); });
  document.querySelectorAll('button, a[href], [role=button]').forEach((el, i) => { if (visible(el) && !nameOf(el)) issues.push(el.localName + ' ' + (i + 1) + ' has no accessible name.'); });
  document.querySelectorAll('input:not([type=hidden]), select, textarea').forEach((el, i) => { if (visible(el) && !nameOf(el)) issues.push('Form field ' + (i + 1) + ' has no label.'); });
  document.querySelectorAll('p, span, a, button, label, li, h1, h2, h3').forEach(el => {
    if (!visible(el) || !el.childNodes.length || ![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return;
    const fg = lum(rgb(getComputedStyle(el).color)), bg = lum(background(el));
    const ratio = (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
    if (ratio < 4.5) issues.push('Contrast ' + ratio.toFixed(2) + ':1 on "' + el.textContent.trim().slice(0, 24) + '" is below 4.5:1.');
  });
  if (!document.querySelector('main, [role=main]')) issues.push('The page has no main landmark.');
  let removed = false, restored = false;
  for (const sheet of document.styleSheets) {
    let rules = [];
    try { rules = [...sheet.cssRules]; } catch {}
    for (const rule of rules) {
      if (!rule.selectorText || !/:focus/.test(rule.selectorText)) continue;
      const outline = rule.style.outlineStyle || rule.style.outline;
      if (/none|^0/.test(outline) && !/:focus-visible/.test(rule.selectorText)) removed = true;
      if (/:focus-visible/.test(rule.selectorText) && outline && !/none/.test(outline)) restored = true;
    }
  }
  if (removed && !restored) issues.push('A :focus rule removes the outline and no :focus-visible style replaces it.');
  const out = target || document.getElementById('audit');
  if (out) out.innerHTML = issues.length
    ? '<strong>' + issues.length + ' issue(s)</strong><ul>' + issues.map(t => '<li>' + t.replace(/[<>&]/g, '') + '</li>').join('') + '</ul>'
    : '<strong>✓ No issues found by the audit.</strong>';
  return issues;
}
<\/script>`;
}

addWebTopic({
  slug:'online-html',title:'HTML Foundations',symbol:'HTML',level:'Beginner',
  subtitle:'Forms, buttons and page landmarks',
  audience:'Beginners who want the browser to do more of the work for them.',
  outcome:'Connect labels to fields, choose the right button type, and structure a page with landmarks that assistive technology can navigate.',
  reading:['MDN HTML elements reference','https://developer.mozilla.org/en-US/docs/Web/HTML/Element'],online:'html',
  units:[
    {
      title:'Connect a label to its field',
      introduction:'A label is more than text above a field. When its for attribute matches the field id, the browser links them: clicking the words focuses the field and screen readers announce the label.',
      code:`<label for="email">Email address</label>
<input id="email" type="email" autocomplete="email">
<output id="out"></output>
<script>
  const field = document.getElementById('email');
  out.textContent = 'Labels connected to the field: ' + field.labels.length;
</script>`,
      before:'for="email"',after:'for="e-mail"',
      predict:choice('How many labels does the browser connect to the email field?',['None, a label only shows text','One'],1,['A label with a matching for attribute is linked to its control.','Correct. for="email" matches id="email", so field.labels contains one label.']),
      observe:['Click the label text','The output reports one connected label. Clicking “Email address” moves focus into the field because the label and the input share the same identifier.'],
      compare:['Break the connection with one character','The for attribute now says e-mail. No element has that id, so the field reports zero labels and clicking the text no longer focuses it.'],
      practice:'Remove the for attribute and instead wrap the input inside the label element. Run the preview and confirm the field still reports one label.',
      review:choice('A label says for="phone" and the input has id="tel". What happens when a visitor clicks the label?',['The phone field is focused','Nothing is focused'],1,['The browser matches the for value to an id exactly.','Correct. No element has id="phone", so the label is not connected.'])
    },
    {
      title:'Choose a button type inside a form',
      introduction:'A button inside a form submits that form unless you say otherwise. Give helper buttons type="button" so they run their own action without sending the form.',
      code:`<form id="signup">
  <label for="name">Name</label>
  <input id="name" value="Mia">
  <button>Preview</button>
  <button type="submit">Sign up</button>
</form>
<output id="out">Nothing yet</output>
<script>
  let submits = 0;
  signup.addEventListener('submit', event => {
    event.preventDefault();
    out.textContent = 'Form submitted ' + (++submits) + ' time(s)';
  });
  signup.querySelector('button').addEventListener('click', () => {
    out.textContent += ' · Preview clicked';
  });
</script>`,
      before:'<button>Preview</button>',after:'<button type="button">Preview</button>',
      predict:choice('What happens when you click Preview?',['Only the preview action runs','The form is also submitted'],1,['A button without a type inside a form is a submit button.','Correct. The default button type is submit, so the submit handler runs too.']),
      observe:['Click Preview','The output shows a submission before the preview message. The Preview button has no type attribute, so the browser treats it as type="submit".'],
      compare:['Declare the helper button','With type="button", clicking Preview no longer submits. Only Sign up increases the submission count.'],
      practice:'Add a third button labelled Clear that empties the name field without submitting. Run the preview and confirm the submission count does not change when you click it.',
      review:choice('Which button submits a form when clicked?',['<button type="button">','<button> with no type'],1,['type="button" has no default action.','Correct. Without a type, a button in a form submits it.'])
    },
    {
      title:'Mark up page landmarks',
      introduction:'Landmark elements such as header, nav, main and footer describe the regions of a page. Screen reader users can jump straight to them, so a page without main is harder to navigate.',
      code:`<header><strong>Orbit School</strong></header>
<nav aria-label="Main"><a href="#courses">Courses</a></nav>
<main id="content">
  <h1>Courses</h1>
  <p>Pick a course to begin.</p>
</main>
<footer>© Orbit School</footer>
<output id="out"></output>
<script>
  const found = [...document.querySelectorAll('header, nav, main, footer')].map(el => el.localName);
  out.textContent = 'Landmarks: ' + found.join(', ');
</script>`,
      before:'<main id="content">',after:'<div id="content">',
      predict:choice('Which landmarks does the script find?',['header, nav, main, footer','Only nav, because it has a label'],0,['Correct. Each of these elements is a landmark by default.','header, main and footer are landmarks without extra attributes.']),
      observe:['Read the landmark list','The script lists four landmark elements. Assistive technology exposes these as banner, navigation, main and contentinfo regions.'],
      compare:['Replace main with a div','The list no longer includes main. The content looks identical, but a screen reader user can no longer jump to the main region.'],
      practice:'Add an aside element with related links after main. Update the selector in the script to include aside and run the preview.',
      review:choice('Why use main instead of a div with the same styling?',['main renders larger text','main exposes a landmark that assistive technology can jump to'],1,['Landmarks change semantics, not default text size.','Correct. The element carries meaning that a generic div does not.'])
    }
  ]
});

addWebTopic({
  slug:'online-accessibility',title:'Accessibility',symbol:'A11Y',level:'Intermediate',
  subtitle:'Names, contrast and visible focus, checked by an audit',
  audience:'Developers who build interfaces and want to test them for keyboard and screen reader users.',
  outcome:'Find and fix missing accessible names, low-contrast text and removed focus outlines using an audit that runs in the preview.',
  reading:['WCAG 2.2 quick reference','https://www.w3.org/WAI/WCAG22/quickref/'],online:'accessibility',
  units:[
    {
      title:'Give an icon button an accessible name',
      introduction:'A button that shows only an icon has no text for a screen reader to announce. aria-label supplies a name without changing what sighted visitors see.',
      code:`<main>
  <p>Course saved to your list.</p>
  <button class="icon"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><path d="M3 3l10 10M13 3L3 13" stroke="black" stroke-width="2"/></svg></button>
</main>
<section id="audit" aria-live="polite"></section>
<script>auditAccessibility();</script>`,
      before:'<button class="icon">',after:'<button class="icon" aria-label="Dismiss message">',
      predict:choice('What does a screen reader announce for the icon button?',['“Dismiss message, button”','“Button” with no name'],1,['Nothing in the markup provides that text.','Correct. The SVG is hidden from assistive technology and the button has no text.']),
      observe:['Run the audit','The audit reports one button with no accessible name. The SVG has aria-hidden="true", so it contributes nothing to the name.'],
      compare:['Add an aria-label','The audit passes. The button looks identical, but it is now announced as “Dismiss message, button”.'],
      practice:'Remove aria-label and instead add <span class="visually-hidden">Dismiss message</span> inside the button. Run the audit and confirm it still passes.',
      review:choice('Which change gives an icon-only button an accessible name?',['Add aria-hidden="true" to the button','Add aria-label="Close"'],1,['That hides the button itself from assistive technology.','Correct. aria-label provides the name that is announced.'])
    },
    {
      title:'Check text contrast against its background',
      introduction:'Body text needs a contrast ratio of at least 4.5:1 with its background. Light grey on white often looks elegant and fails that threshold.',
      code:`<style>
  .note { color: #9a9a9a; background: #ffffff; padding: 8px; }
</style>
<main>
  <p class="note">Enrollment closes on Friday.</p>
</main>
<section id="audit" aria-live="polite"></section>
<script>auditAccessibility();</script>`,
      before:'color: #9a9a9a;',after:'color: #595959;',
      predict:choice('Does #9a9a9a text on white meet the 4.5:1 minimum?',['Yes','No'],1,['The ratio is about 2.8:1.','Correct. The audit measures about 2.8:1, below the minimum for body text.']),
      observe:['Read the measured ratio','The audit computes the relative luminance of both colors and reports a ratio below 4.5:1 for the note.'],
      compare:['Darken the text','#595959 on white measures about 7:1, so the audit passes. The design keeps a grey tone while staying readable.'],
      practice:'Change the background to #f0f0f0 and adjust the text color until the audit passes again. Record the darkest background that still works with #595959.',
      review:choice('Which pair is more likely to pass for small body text?',['#777 on #fff','#555 on #fff'],1,['#777 on white is about 4.48:1, just below the minimum.','Correct. #555 on white is about 7.5:1.'])
    },
    {
      title:'Keep keyboard focus visible',
      introduction:'Keyboard users follow the focus outline to know where they are. Removing it with outline: none, without a replacement, leaves them lost.',
      code:`<style>
  button:focus { outline: none; }
  button { padding: 8px 14px; }
</style>
<main>
  <button>Save course</button>
  <button>Share course</button>
</main>
<section id="audit" aria-live="polite"></section>
<script>auditAccessibility();</script>`,
      before:'button:focus { outline: none; }',after:'button:focus-visible { outline: 3px solid #a31187; outline-offset: 2px; }',
      predict:choice('Press Tab into the preview. Can you see which button has focus?',['Yes','No'],1,['The rule removes the default outline.','Correct. outline: none removes the only focus indicator.']),
      observe:['Tab through the buttons','The audit flags a :focus rule that removes the outline with no :focus-visible replacement.'],
      compare:['Replace it with :focus-visible','The audit passes. Keyboard focus now shows a thick outline, while mouse clicks do not show it in most browsers.'],
      practice:'Style the focus indicator with a box-shadow instead of an outline and confirm the buttons remain clearly distinguishable when focused.',
      review:choice('Which rule keeps a visible indicator for keyboard users?',['button:focus { outline: none; }','button:focus-visible { outline: 3px solid; }'],1,['That removes the indicator.','Correct. :focus-visible draws the outline when the browser decides focus should be shown.'])
    }
  ]
});

// Lessons in these courses use the standard Predict → Trace → Practice → Review
// flow. Their Practice labs come from the graded roadmap exercises.
const onlineCourseLabs = {
  'online-react': {
    'Render a component from data': ['react', 'Components and JSX'],
    'Update the screen with state': ['react', 'State with useState'],
    'Render a list with stable keys': ['react', 'Lists and keys']
  },
  'online-typescript': {
    'Narrow a value before using it': ['ts', 'Narrowing'],
    'Model optional and literal fields': ['ts', 'Union, literal and optional types'],
    'Write a generic function': ['ts', 'Generics']
  },
  'online-postgresql': {
    'Filter rows with WHERE': ['sql', 'SELECT: reading data'],
    'Combine tables with a JOIN': ['sql', 'JOINs'],
    'Summarise rows with GROUP BY': ['sql', 'GROUP BY and aggregates']
  }
};

function onlineCourseLab(courseSlug, title) {
  const ref = onlineCourseLabs[courseSlug]?.[title];
  if (!ref) return null;
  const [kind, source] = ref;
  if (kind === 'react') return typeof reactExercises !== 'undefined' ? reactExercises[source] || null : null;
  if (kind === 'ts') return typeof tsExercises !== 'undefined' ? tsExercises[source] || null : null;
  if (kind === 'sql') return typeof topicLab === 'function' ? topicLab('databases', source) || null : null;
  return null;
}

function addOnlineCourse({slug,title,symbol,ecosystem='Web',level,subtitle,audience,outcome,reading,online,units}) {
  courses.push({slug,title,symbol,level,ecosystem,description:outcome,tag:subtitle,
    topics:units.map(unit=>unit.title),index:courses.length,online});
  guides[slug]=[subtitle,audience,outcome,reading[0],reading[1]];
  lessons[slug]=units.map(unit=>({...lesson(unit.title,unit.introduction,unit.code,unit.explanation,unit.challenge,unit.answers,unit.correct,unit.feedback),expected:unit.expected}));
}

addOnlineCourse({
  slug:'online-react',title:'React Essentials',symbol:'React',level:'Beginner',
  subtitle:'Components, state and lists',
  audience:'JavaScript developers writing their first React components.',
  outcome:'Render components from props, update the screen with state, and keep list items attached to the right data with keys.',
  reading:['React documentation: Learn','https://react.dev/learn'],online:'react',
  units:[
    {title:'Render a component from data',
      introduction:'A component is a function that returns JSX. Pass it data through props and React renders the same markup with different values.',
      code:'function CourseCard({ title, lessons }) {\n  return <article>\n    <h2>{title}</h2>\n    <p>{lessons} lessons</p>\n  </article>;\n}\n\nexport default function App() {\n  return <CourseCard title="Modern CSS" lessons={3} />;\n}',
      explanation:'App calls CourseCard with two props. The curly braces in JSX insert the values, so the heading shows Modern CSS and the paragraph shows 3 lessons.',
      expected:'The preview shows a heading “Modern CSS” and the text “3 lessons”.',
      challenge:'What does the paragraph show if App passes lessons={5}?',answers:['3 lessons','5 lessons'],correct:1,
      feedback:['The component reads the prop on every render.','Correct. {lessons} inserts whatever value App passes.']},
    {title:'Update the screen with state',
      introduction:'A normal variable resets every time React calls your component. useState keeps a value between renders and re-renders the component when you set it.',
      code:'import { useState } from "react";\n\nexport default function Enroll() {\n  const [seats, setSeats] = useState(0);\n  return <button onClick={() => setSeats(seats + 1)}>\n    Seats taken: {seats}\n  </button>;\n}',
      explanation:'The first render reads seats as 0. Each click calls setSeats, React stores the new value and calls Enroll again, so the button text updates.',
      expected:'The button starts at “Seats taken: 0” and increases by one per click.',
      challenge:'Why does a plain let seats = 0 not update the button?',answers:['React re-runs the function and resets the variable','let variables cannot be changed'],correct:0,
      feedback:['Correct. Only state survives between renders and triggers a new render.','let can change, but changing it does not tell React to render again.']},
    {title:'Render a list with stable keys',
      introduction:'map turns an array into a list of elements. Give each element a key taken from the data so React can match rows across renders.',
      code:'const courses = [\n  { id: "css", title: "Modern CSS" },\n  { id: "ts", title: "TypeScript" }\n];\n\nexport default function CourseList() {\n  return <ul>\n    {courses.map(course => <li key={course.id}>{course.title}</li>)}\n  </ul>;\n}',
      explanation:'Each li receives the id as its key. If the array is sorted or an item is inserted, React uses the key to keep each row’s state with the right course.',
      expected:'The preview lists “Modern CSS” and “TypeScript”.',
      challenge:'Which key is safest for a list that can be sorted?',answers:['The array index','The course id'],correct:1,
      feedback:['Indexes change when the order changes, so state can move to the wrong row.','Correct. A stable id stays with the same item in any order.']}
  ]
});

addOnlineCourse({
  slug:'online-typescript',title:'TypeScript Essentials',symbol:'TS',level:'Beginner',
  subtitle:'Narrowing, literal types and generics',
  audience:'JavaScript developers who want the compiler to catch mistakes before the browser does.',
  outcome:'Narrow union types before use, model optional and literal fields, and write generic functions that keep their input types.',
  reading:['TypeScript Handbook','https://www.typescriptlang.org/docs/handbook/intro.html'],online:'typescript',
  units:[
    {title:'Narrow a value before using it',
      introduction:'A union type says a value can be one of several types. Check which one you have with typeof before calling methods that only one of them supports.',
      code:'function label(value: string | number) {\n  if (typeof value === "number") return value.toFixed(1);\n  return value.toUpperCase();\n}\n\nconsole.log(label(3));\nconsole.log(label("css"));',
      explanation:'Inside the if block TypeScript knows value is a number. After the return, the only remaining type is string, so toUpperCase is allowed.',
      expected:'The console prints 3.0 and then CSS.',
      challenge:'What does TypeScript report for value.toUpperCase() before the typeof check?',answers:['Nothing, strings and numbers both have it','toUpperCase does not exist on type number'],correct:1,
      feedback:['Numbers have no toUpperCase method.','Correct. The union must be narrowed first.']},
    {title:'Model optional and literal fields',
      introduction:'Literal types restrict a field to exact values, and ? marks a field that may be missing. Together they describe data more precisely than string.',
      code:'type Lead = {\n  name: string;\n  status: "new" | "won" | "lost";\n  phone?: string;\n};\n\nconst lead: Lead = { name: "Mia", status: "won" };\nconsole.log(lead.phone ?? "no phone");',
      explanation:'status accepts only the three listed strings. phone is optional, so its type is string | undefined and the ?? fallback handles the missing value.',
      expected:'The console prints “no phone”.',
      challenge:'What happens if you assign status: "pending"?',answers:['It compiles because "pending" is a string','The compiler reports that "pending" is not assignable'],correct:1,
      feedback:['The field accepts only the literal values in the union.','Correct. The literal union rejects other strings.']},
    {title:'Write a generic function',
      introduction:'A generic function takes a type parameter so its return type follows its input. first<T> returns the same type as the array elements.',
      code:'function first<T>(items: T[]): T | undefined {\n  return items[0];\n}\n\nconst title = first(["CSS", "TypeScript"]);\nconst count = first([3, 5]);\nconsole.log(title?.toUpperCase(), count?.toFixed(0));',
      explanation:'TypeScript infers T as string for the first call and number for the second, so each result keeps the methods of its element type.',
      expected:'The console prints CSS 3.',
      challenge:'What type does first([3, 5]) return?',answers:['number | undefined','any'],correct:0,
      feedback:['Correct. T is inferred as number and the array may be empty.','Generics keep the specific type instead of falling back to any.']}
  ]
});

addOnlineCourse({
  slug:'online-postgresql',title:'PostgreSQL Essentials',symbol:'PG',ecosystem:'Databases',level:'Beginner',
  subtitle:'Filtering, joins and aggregates',
  audience:'Developers who want to read and summarise application data with SQL.',
  outcome:'Filter rows, combine related tables with joins, and summarise data with GROUP BY, running every query against a real SQL engine in the browser.',
  reading:['PostgreSQL tutorial','https://www.postgresql.org/docs/current/tutorial.html'],online:'postgresql',
  units:[
    {title:'Filter rows with WHERE',
      introduction:'SELECT chooses columns and WHERE chooses rows. Only rows for which the condition is true appear in the result.',
      code:"SELECT id, name\nFROM courses\nWHERE name LIKE '%S%'\nORDER BY id;",
      explanation:'The database checks the condition for each course and returns only those whose name contains a capital S, in id order.',
      expected:'Courses whose names contain S, ordered by id.',
      challenge:'Which clause decides which rows are returned?',answers:['SELECT','WHERE'],correct:1,
      feedback:['SELECT chooses columns, not rows.','Correct. WHERE filters rows.']},
    {title:'Combine tables with a JOIN',
      introduction:'A join matches rows from two tables using a shared key. enrollments.course_id points to courses.id.',
      code:'SELECT courses.name, enrollments.id AS enrollment\nFROM courses\nJOIN enrollments ON enrollments.course_id = courses.id\nORDER BY enrollments.id;',
      explanation:'For each enrollment the database finds the course with the matching id and returns one combined row. Courses with no enrollments are left out by an inner join.',
      expected:'One row per enrollment, with its course name.',
      challenge:'A course has no enrollments. Does an inner JOIN return it?',answers:['Yes, with an empty enrollment','No'],correct:1,
      feedback:['That is what LEFT JOIN does.','Correct. An inner join keeps only rows that match on both sides.']},
    {title:'Summarise rows with GROUP BY',
      introduction:'GROUP BY collapses rows that share a value into one group, and aggregate functions such as COUNT summarise each group.',
      code:'SELECT courses.name, COUNT(enrollments.id) AS students\nFROM courses\nLEFT JOIN enrollments ON enrollments.course_id = courses.id\nGROUP BY courses.id\nORDER BY students DESC, courses.name;',
      explanation:'The LEFT JOIN keeps every course, GROUP BY makes one group per course and COUNT counts the matching enrollments, which is 0 for a course nobody joined.',
      expected:'One row per course with its number of enrollments.',
      challenge:'Why count enrollments.id rather than *?',answers:['COUNT(*) would count 1 for a course with no enrollments','There is no difference'],correct:0,
      feedback:['Correct. The LEFT JOIN produces one row with NULLs, which COUNT(*) counts and COUNT(enrollments.id) skips.','A course with no enrollments shows the difference.']}
  ]
});
