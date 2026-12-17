// Positions are in a shared 352-unit viewBox. Keep IDs out of the SVG so that
// the same figure can appear in the side panel and the zoom dialog together.
const topicDiagramNames = {
  flow:'Process', cycle:'Cycle', compare:'Comparison', exchange:'Request & response',
  split:'Branching', fan:'Branching', merge:'Convergence', diamond:'Parallel paths',
  decision:'Decision', layers:'Structure'
};

function topicDiagramLayout([kind, ...labels]) {
  const n = labels.length;
  const rows = [];
  const links = [];
  const link = (from, to, caption = '') => links.push({from,to,caption});
  // Row entries refer to the topic's own labels. Process paths turn at the
  // outer edge, so a narrow phone never has more than three boxes across.
  switch (kind) {
    case 'flow':
    case 'cycle':
      if (n === 3) rows.push([0,1,2]);
      else if (n === 4) rows.push([0,1],[3,2]);
      else rows.push([0,1,2],[5,4,3]);
      for (let i=1; i<n; i++) link(i-1,i);
      if (kind === 'cycle') link(n-1,0);
      break;
    case 'compare':
      for (let i=0; i<n; i+=2) {
        rows.push([i,i+1]);
        link(i,i+1);
      }
      break;
    case 'exchange':
      rows.push([0,1]);
      link(0,1,labels[2]);
      link(1,0,labels[3]);
      break;
    case 'decision': {
      const test = n-3;
      if (test) { rows.push([0]); link(0,1); }
      rows.push([test],[test+1,test+2]);
      link(test,test+1,'Yes');
      link(test,test+2,'No');
      break;
    }
    case 'diamond':
    case 'fan':
    case 'split':
      rows.push([0],kind === 'fan' ? [1,2,3] : [1,2]);
      for (const id of rows[1]) link(0,id);
      if (kind === 'diamond') {
        rows.push([3]);
        link(1,3); link(2,3);
      } else if (n === 5) {
        rows.push([3,4]);
        link(1,3); link(2,4);
      }
      break;
    case 'merge':
      rows.push([0,1],[2]);
      link(0,2); link(1,2);
      if (n === 4) { rows.push([3]); link(2,3); }
      break;
    case 'layers':
      labels.forEach((_,i) => rows.push([i]));
      break;
    default: throw Error('Unknown topic diagram layout');
  }
  return {kind,labels,rows,links};
}

// Keep long identifiers intact when possible. The width estimate also works
// in the curriculum test runner, which has no browser text measurement API.
function topicDiagramLines(label, width) {
  const weight = ch => /[ .,:!ilI'|]/.test(ch) ? 4 : /[MW@%]/.test(ch) ? 12 :
    /[A-Z0-9mw]/.test(ch) ? 9 : 7.6;
  const size = word => [...word].reduce((sum,ch) => sum+weight(ch),0);
  const lines = [];
  let line = '';
  for (let word of label.split(' ')) {
    if (line && size(line+' '+word) > width) { lines.push(line); line = ''; }
    while (size(word) > width) {
      let split = 1;
      while (split < word.length && size(word.slice(0,split+1)) <= width) split++;
      lines.push(word.slice(0,split));
      word = word.slice(split);
    }
    line += (line ? ' ' : '') + word;
  }
  if (line) lines.push(line);
  return lines;
}

function topicDiagramIcon(label) {
  // Small, locally drawn symbols mark what each step acts on.
  const icons = [
    [/subscribe|listen|watch|feed|stream|notification|socket|live |broadcast/i,
      'M12 10a2 2 0 1 1-4 0a2 2 0 0 1 4 0M6 6Q2 10 6 14M14 6Q18 10 14 14M4 3Q-2 10 4 17M16 3Q22 10 16 17'],
    [/click|select|tap\b|pick|choose|pointer|press|focus|cursor/i,
      'M3 2L17 9L11 10L16 16L13 18L8 12L5 17Z'],
    [/error|deny|reject|abort|stop|fail|clean up|undo|remove|drop\b|404|block |ignore|discard/i,
      'M18 10a8 8 0 1 1-16 0a8 8 0 0 1 16 0M7 7L13 13M7 13L13 7'],
    [/pass\b|allow|confirm|ready|success|release|approve|accepted|complete|assert|result|done|healthy/i,
      'M18 10a8 8 0 1 1-16 0a8 8 0 0 1 16 0M6 10L9 13L14 7'],
    [/camera|image|canvas|photo|pixel|texture|scene|frame|preview|picture|screenshot/i,
      'M2 3H18V17H2ZM2 14L7 9L11 13L14 10L18 14M14 7a1 1 0 1 1-2 0a1 1 0 1 1 2 0'],
    [/gpu|cpu|memory|heap|engine|device|process|compute|calculate|model|classifier/i,
      'M4 4H16V16H4ZM7 7H13V13H7ZM7 1V4M13 1V4M7 16V19M13 16V19M1 7H4M1 13H4M16 7H19M16 13H19'],
    [/request|fetch|send|post\b|mail|submit|publish|deliver/i,
      'M2 8L18 2L12 18L9 11ZM9 11L18 2'],
    [/stats|count|total|metrics?|rate\b|score|price|cost|amount|sales|quota|percent|sum\b|usage|%/i,
      'M3 3V17H18M7 13V10M11 13V5M15 13V8'],
    [/load|receive|import|install|download|input|inbox|accept/i,
      'M10 2V12M6 8L10 12L14 8M3 12V17H17V12'],
    [/list|listings|fields|array|steps|queue|items|tasks|batch|plan|options|review/i,
      'M7 5H18M7 10H18M7 15H18M2 5H3M2 10H3M2 15H3'],
    [/database|\bdb\b|sql|redis|cache|\bstore|storage|index|rows|\btable|snapshot|record/i,
      'M2 5C2 1 18 1 18 5S2 9 2 5V15C2 19 18 19 18 15V5M2 10C2 14 18 14 18 10'],
    [/server|host|worker|service|node|instance|runtime|backend|gateway/i,
      'M2 3H18V9H2ZM2 11H18V17H2ZM5 6H6M5 14H6'],
    [/loop|reload|retry|update|refresh|sync|repeat|restore|reuse/i,
      'M3 9a7 7 0 0 1 12-4l2 2M17 3v4h-4M17 11a7 7 0 0 1-12 4l-2-2M3 17v-4h4'],
    [/user|client|visitor|cashier|owner|customer|agent|reviewer/i,
      'M14 6a4 4 0 1 1-8 0a4 4 0 0 1 8 0M3 18v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1'],
    [/\?|decision|verify|check|valid|auth|policy|permission|access|secure|session/i,
      'M10 1L18 4V9Q18 15 10 19Q2 15 2 9V4ZM6.5 9.5L9 12L14 7'],
    [/time|delay|clock|wait|second|duration|expiry|minute|latency|\d ms/i,
      'M18 10a8 8 0 1 1-16 0a8 8 0 0 1 16 0M10 5v5l3 2'],
    [/query|search|lookup|find|inspect|filter|measure|analy/i,
      'M14 8a6 6 0 1 1-12 0a6 6 0 0 1 12 0M13 13L18 18'],
    [/browser|app\b|page|screen|display|render|window|view|panel|show|UI\b|visible/i,
      'M2 3H18V14H2ZM10 14V17M6 17H14M2 6H18'],
    [/URL|http|network|domain|origin|DNS|edge|web/i,
      'M18 10a8 8 0 1 1-16 0a8 8 0 0 1 16 0M2 10H18M10 2Q2 10 10 18Q18 10 10 2'],
    [/commit|branch|merge|git|version|connection|graph/i,
      'M6 5a2 2 0 1 1-4 0a2 2 0 0 1 4 0M6 15a2 2 0 1 1-4 0a2 2 0 0 1 4 0M18 5a2 2 0 1 1-4 0a2 2 0 0 1 4 0M4 7V13M16 7Q16 13 6 13'],
    [/\(|\[|JS\b|function|code|component|module|script|format|parse|compile|JSON|API/i,
      'M6 5L1 10L6 15M14 5L19 10L14 15M12 3L8 17'],
    [/file|text|document|invoice|report|article|note|label|message|log|title/i,
      'M4 2H12L16 6V18H4ZM12 2V6H16M7 10H13M7 14H11']
  ];
  return icons.find(([pattern]) => pattern.test(label))?.[1] ||
    'M2 6L10 2L18 6V14L10 18L2 14ZM2 6L10 10L18 6M10 10V18';
}

function topicDiagramSVG(node) {
  const {kind,labels,rows,links} = topicDiagramLayout(node.guide.diagram);
  const stacked = kind === 'layers';
  const exchange = kind === 'exchange';
  const boxes = [];
  let height = 10;
  for (const [level,row] of rows.entries()) {
    const narrow = row.length === 3;
    const w = stacked ? 316 - level*28 : [0,204,146,94][row.length];
    const offset = narrow ? 121 : 182;
    const available = w - (narrow ? 10 : 43);
    const lines = row.map(id => topicDiagramLines(labels[id],available));
    const h = Math.max(stacked ? 38 : 52, Math.max(...lines.map(l=>l.length))*16 + (narrow ? 38 : 16));
    row.forEach((id,i) => {
      const x = 176 + (i - (row.length-1)/2)*offset;
      boxes[id] = {x, y:height+h/2, w,h, lines:lines[i],narrow};
    });
    height += h;
    if (level < rows.length-1) height += stacked ? 5 : kind === 'compare' ? 12 :
      kind === 'decision' && level === rows.length-2 ? 55 : 32;
  }
  height += 10;
  const description = [node.title,topicDiagramNames[kind]];
  const text = (x,y,label,style='') =>
    `<text class="${style}" x="${x}" y="${y}" text-anchor="middle">${escapeHtml(label)}</text>`;
  function arrow(path,x,y,angle) {
    return `<path d="${path}"/><path d="M-5 -4L0 0L-5 4" transform="translate(${x} ${y}) rotate(${angle})"/>`;
  }
  function connector({from,to,caption}) {
    const a = boxes[from], b = boxes[to];
    description.push(labels[from] + (caption ? ' — '+caption : '') + ' → ' + labels[to]);
    if (exchange) {
      const y = a.y + a.h/2 + (from ? 101 : 45);
      return text(176,y-9,caption,'kt-arrow-label') +
        arrow(`M${a.x} ${y}H${b.x}`,b.x,y,from ? 180 : 0);
    }
    if (a.y === b.y) {
      const sign = Math.sign(b.x-a.x);
      const start = a.x + sign*(a.w/2+3), end = b.x - sign*(b.w/2+4);
      return arrow(`M${start} ${a.y}H${end}`,end,a.y,sign>0 ? 0 : 180);
    }
    const sign = Math.sign(b.y-a.y);
    const start = a.y + sign*(a.h/2+2), end = b.y - sign*(b.h/2+4);
    const bend = start + (end-start)*(caption ? .32 : .5);
    const path = `M${a.x} ${start}C${a.x} ${bend} ${b.x} ${bend} ${b.x} ${end}`;
    return arrow(path,b.x,end,sign*90) + (caption ? text(b.x + (b.x<a.x ? -14 : 14),end-13,caption,'kt-arrow-label') : '');
  }
  let edges = '';
  if (exchange) {
    const start = height-10;
    edges = boxes.map(b=>`<path stroke-dasharray="3 4" d="M${b.x} ${start}v114"/>`).join('');
    height += 114;
  }
  if (stacked) description.push('Top to bottom, '+labels.join(', '));
  edges += links.map(connector).join('');
  const blocks = boxes.map(({x,y,w,h,lines,narrow},id) => {
    const input = id === 0 || (!exchange && !stacked && !links.some(e=>e.to===id));
    const output = exchange ? id === 1 : stacked ? id === boxes.length-1 : !links.some(e=>e.from===id);
    const color = input ? 'start' : output ? 'end' : 'mid';
    const ix = narrow ? -9 : -w/2+10;
    const iy = narrow ? -h/2+9 : -9;
    const ty = (narrow ? 13 : 0) + 4.5 - (lines.length-1)*8;
    return `<g class="kt-figure-node kt-figure-${color}" transform="translate(${x} ${y})">
      <rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="10"/>
      <path transform="translate(${ix} ${iy}) scale(.9)" d="${topicDiagramIcon(labels[id])}"/>
      ${lines.map((line,i)=>text(narrow ? 0 : 12,ty+i*16,line)).join('')}
    </g>`;
  }).join('');
  return `<svg class="kt-figure" viewBox="0 0 352 ${height}" role="img" aria-label="${escapeHtml(description.join('. '))}">
    <g class="kt-figure-edges">${edges}</g>${blocks}</svg>`;
}

function topicDiagramMarkup(node) {
  return `<figure class="kt-diagram">
    <figcaption><span>${topicDiagramNames[node.guide.diagram[0]]} diagram</span>
      ${treeButton('diagram','expand','Enlarge diagram')}</figcaption>
    ${topicDiagramSVG(node)}
  </figure>`;
}

function openTopicDiagram(dialog,node) {
  const guide = node.guide;
  dialog.innerHTML = `<div class="kt-diagram-head"><h2 id="kt-diagram-title">${escapeHtml(node.title)}</h2>
      ${treeButton('dismiss','close','Close diagram')}</div>
    <div class="kt-diagram-viewport" tabindex="0" role="region" aria-label="Diagram for ${escapeHtml(node.title)}">
      ${topicDiagramSVG(node)}
    </div>
    <div class="kt-diagram-controls">
      ${treeButton('smaller','minus','Zoom out diagram')}<output>100%</output>
      ${treeButton('larger','plus','Zoom in diagram')}${treeButton('reset-diagram','fit','Fit diagram')}
    </div><p>${escapeHtml(guide.walkthrough)}</p>`;
  const get = action => dialog.querySelector('[data-action="'+action+'"]');
  const svg = dialog.querySelector('svg.kt-figure');
  const {width,height} = svg.viewBox.baseVal;
  let zoom = 100;
  function setZoom(value) {
    zoom = value;
    svg.style.width = zoom+'%';
    svg.style.maxWidth = (zoom*.58*width/height)+'dvh';
    dialog.querySelector('output').value = zoom+'%';
    get('smaller').disabled = zoom <= 100;
    get('larger').disabled = zoom >= 225;
  }
  get('smaller').onclick = () => setZoom(zoom-25);
  get('larger').onclick = () => setZoom(zoom+25);
  get('reset-diagram').onclick = () => setZoom(100);
  get('dismiss').onclick = () => dialog.close();
  dialog.onclose = () => dialog.replaceChildren();
  setZoom(100);
  dialog.showModal();
}
