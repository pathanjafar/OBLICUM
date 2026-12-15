// Marked questions and scenes for HTML, CSS and the short web courses. Same shape as predict-questions.js.
// Layout scenes show real boxes: html is drawn once and each frame gives it other css, html or width.
// data-k names a box, so the player can move it from its old place to its new one.
// measure: [frame, expression, result]. The recorder checks these in a real browser.
//   $ finds an element, box gives its size and place, css reads a computed style.
const WEB_BOX='.b{background:#d9ecf8;border:2px solid #0768a5;border-radius:4px;padding:10px;font:16px/1.4 sans-serif;color:#10202b}';

predictQuestion('html','Document structure',{
  code:`<!DOCTYPE html>
<html lang="en">
<head>
  <title>Leads</title>
</head>
<body><h1>Leads</h1></body>
</html>`,
  ask:'This page has no viewport tag. How does it look on a phone?',
  answers:['Tiny, as if zoomed out','Normal, at phone width','It does not open'],correct:0,
  why:['Phones assume an old desktop page about 980 px wide and shrink it to fit. Add the viewport meta tag.',
    'Phones only use their real width if the page asks for it.',
    'The page is valid. Only the viewport tag is missing.'],
  scene:{title:'The same page on a 320 px phone',html:'<div class="phone"><div class="page" data-k="p"><h1>Leads</h1><p>Asha, Ravi and Meera are waiting for a call.</p></div></div>',
    base:'.phone{width:200px;height:230px;border:8px solid #222;border-radius:18px;overflow:hidden;background:#fff}.page{font-family:sans-serif;padding:16px;transform-origin:0 0}h1{font-size:32px;margin:0 0 12px}p{font-size:16px;margin:0}',frames:[
    {n:3,say:'Without the tag the phone pretends to be 980 px wide and shrinks the result. Nobody can read this.',css:'.page{width:980px;transform:scale(.19)}'},
    {n:3,say:'<meta name="viewport" content="width=device-width, initial-scale=1"> tells it to use its real width. Text has its normal size.',css:'.page{width:184px;transform:none}h1{font-size:26px}'}]}
});
predictQuestion('html','Text, links and images',{
  code:`<a href="/report">
  <img src="chart.png">
</a>`,
  ask:'The image has no alt. What does a screen reader say at this link?',
  answers:['Nothing','Something like "chart.png" or the address','"Image"'],correct:1,
  why:['A link without a name still has to be announced, so the screen reader looks for anything it can use.',
    'Without alt it falls back to the file name or the address. alt="March report" gives the link a real name.',
    'Some say "image" as well, but that alone would not tell you where the link goes either.'],
  scene:{title:'What is announced',frames:[
    {n:2,say:'No alt. The screen reader has no name for the link and reads what it can find.',v:{alt:'missing','You hear':'link, chart.png'}},
    {n:2,say:'alt="" means: this image is decoration, skip it. Now the link has no name at all.',v:{alt:'""','You hear':'link, /report'}},
    {n:2,say:'alt="Open the March report" says where the link goes.',v:{alt:'"Open the March report"','You hear':'link, Open the March report'}}]}
});
predictQuestion('html','Lists and tables',{
  code:`<table>
  <tr><td>Name</td><td>Status</td></tr>
  <tr><td>Asha</td><td>New</td></tr>
</table>`,
  ask:'The first row holds the headings, but uses td. Someone moves to "New" with a screen reader. What do they hear?',
  answers:['"New"','"Status, New"','"Asha, New"'],correct:0,
  why:['To the browser these are all ordinary cells, so there is no heading to read.',
    'That needs <th scope="col">Status</th>. Then the heading is read with every cell below it.',
    'A row heading would need <th scope="row">Asha</th>.'],
  scene:{title:'Moving through the Status column',base:'table{border-collapse:collapse;font:16px sans-serif}td,th{border:1px solid #9bb;padding:8px 14px;text-align:left}',
    html:'<table><tr><td>Name</td><td>Status</td></tr><tr><td>Asha</td><td class="now">New</td></tr></table>',frames:[
    {n:3,say:'All cells are td. At this cell you only hear "New".',css:'.now{outline:3px solid #0768a5}',v:{'You hear':'New'}},
    {n:2,say:'With th the first row becomes headings. Browsers also make them bold.',css:'tr:first-child td{font-weight:700;background:#eef}.now{outline:3px solid #0768a5}',v:{'You hear':'Status, New'}}]}
});
predictQuestion('html','Forms',{
  code:`<form>
  <input id="name" value="Asha">
  <input name="phone" value="555-0100">
  <input name="city" value="Pune" disabled>
</form>`,
  ask:'Which fields are sent when this form is submitted?',
  answers:['All three','name and phone','Only phone'],correct:2,
  why:['Two of them are left out, and the browser gives no warning.',
    'The first field has an id but no name attribute. id is for labels and CSS.',
    'A field is sent only if it has a name and is not disabled.'],
  scene:{title:'Which fields make it',frames:[
    {n:2,say:'id="name" is not a name. This field is left out.',v:{Sent:[]}},
    {n:3,say:'This one has a name, so it is sent.',v:{Sent:['phone=555-0100']}},
    {n:4,say:'It has a name, but disabled fields are never sent. Use readonly if the value should go along.',v:{Sent:['phone=555-0100']}},
    {n:2,say:'Add name="name" to the first field and it is sent too.',v:{Sent:['name=Asha','phone=555-0100']}}]}
});
predictQuestion('html','Semantic HTML',{
  code:`<div class="nav">…</div>
<div class="main">
  <div class="title">Leads</div>
</div>`,
  ask:'This page looks perfect. What does a screen reader user lose?',
  answers:['Nothing, because the text is there','The colours and layout','The way to jump to the main part or a heading'],correct:2,
  why:['The text can be read, but only from top to bottom. The shortcuts are gone.',
    'Those do not matter to a screen reader. The structure does.',
    'nav, main and h1 create places to jump to. A div says nothing about its content, whatever its class is called.'],
  scene:{title:'What can you jump to?',base:'.b{display:block;margin:0 0 8px}'+WEB_BOX,html:'<div class="b">nav</div><div class="b">main<div>Leads</div></div>',frames:[
    {n:1,say:'Three divs. The class names help you, but nobody else can see them.',v:{Landmarks:[],Headings:[]},css:''},
    {n:1,say:'<nav> becomes a place to jump to.',v:{Landmarks:['navigation']},css:'.b:nth-of-type(1){border-style:double;border-width:5px}'},
    {n:2,say:'<main> too. One key press skips the whole menu.',v:{Landmarks:['navigation','main']},css:'.b{border-style:double;border-width:5px}'},
    {n:3,say:'<h1> puts Leads into the list of headings. The page still looks the same once you style it.',v:{Headings:['1 Leads']},css:'.b{border-style:double;border-width:5px}.b div{font-weight:700;font-size:22px}'}]}
});
predictQuestion('html','Accessibility basics',{
  code:`<div class="btn" onclick="save()">Save</div>
<button onclick="save()">Save</button>`,
  ask:'Someone presses Tab and then Enter. Which of the two can they use?',
  answers:['Both','Only the div','Only the button'],correct:2,
  why:['onclick alone does not make a div reachable with the keyboard.',
    'The other way round. Tab skips the div completely.',
    'A button takes focus, reacts to Enter and Space, and announces itself. The div does none of that.'],
  scene:{title:'Press Tab',base:'.btn,button{display:inline-block;font:16px sans-serif;padding:10px 18px;margin-right:12px;border:1px solid #555;border-radius:6px;background:#eee;color:#111}',html:'<div class="btn">Save</div><button>Save</button>',frames:[
    {n:1,say:'They look the same.',css:'',v:{Focus:'top of the page'}},
    {n:2,say:'Tab goes straight past the div and lands on the button.',css:'button{outline:4px solid #0768a5;outline-offset:2px}',v:{Focus:'the real button'}},
    {n:2,say:'Enter presses it. The div could only be used with a mouse or a finger.',v:{Result:'saved'}}]}
});
predictQuestion('html','Meta tags and SEO',{
  code:`<head>
  <title>Home</title>
  <meta name="description" content="Learn full-stack
    development in 12 weeks.">
</head>`,
  ask:'A search engine lists this page. What is most likely the blue line you click?',
  answers:['Home','Learn full-stack development in 12 weeks.','The first heading on the page'],correct:0,
  why:['The title is normally used for the link. "Home" tells nobody what the page is about.',
    'The description may appear as the grey text below the link.',
    'Search engines sometimes choose another text, but the title comes first.'],
  scene:{title:'In the search results',base:'a{color:#1a0dab;font:20px sans-serif;text-decoration:underline}p{font:14px/1.5 sans-serif;color:#444;margin:4px 0 0;max-width:420px}',html:'<a>Home</a><p>Learn full-stack development in 12 weeks.</p>',frames:[
    {n:2,say:'The title becomes the link. This one could be any site in the world.',css:''},
    {n:2,say:'A title that names the page and the site tells people what they will get.',html:'<a>Full-stack course, 12 weeks | Orbit School</a><p>Learn full-stack development in 12 weeks.</p>'},
    {n:3,say:'The description does not change your position in the list. It helps people decide to click.',html:'<a>Full-stack course, 12 weeks | Orbit School</a><p><mark>Learn full-stack development in 12 weeks.</mark></p>'}]}
});
predictQuestion('html','Images and media',{
  code:`<img src="team.jpg" alt="The team">
<p>Read more about us</p>`,
  ask:'The image is 300 px high and loads slowly. What happens to the paragraph when it arrives?',
  answers:['It is covered by the image','It stays where it is','It jumps down by about 300 px'],correct:2,
  why:['Images push content away. They do not cover it.',
    'That needs width and height on the img, so the space is kept free.',
    'The browser does not know the size in advance, so it leaves no room. You may hit the wrong link when it jumps.'],
  scene:{title:'While the image loads',html:'<div class="img" data-k="i"></div><p data-k="p">Read more about us</p>',base:'.img{background:linear-gradient(135deg,#9cc9e6,#0768a5);width:260px;border-radius:4px}p{font:16px sans-serif;margin:8px 0}',frames:[
    {n:1,say:'The image is still on its way. No room is kept for it.',css:'.img{height:0}'},
    {n:2,say:'It arrives, and the text jumps down while you are reading.',css:'.img{height:140px}'},
    {n:1,say:'With width and height the browser keeps the space free from the start.',css:'.img{height:140px;background:#e8eef2}'},
    {n:2,say:'The image appears in its place and nothing moves.',css:'.img{height:140px}'}]},
  measure:[[0,"box('p').top<20",true],[1,"box('p').top>=140",true],[2,"box('p').top",148]]
});
predictQuestion('html','ARIA',{
  code:`<div role="button" onclick="save()">Save</div>`,
  ask:'role="button" was added. What does it change?',
  answers:['The div now works with the keyboard','Only what a screen reader says','It now looks like a button'],correct:1,
  why:['ARIA never adds behaviour. You would still need tabindex and code for Enter and Space.',
    'It is announced as a button, but pressing Enter does nothing. That is worse than before. Use <button>.',
    'ARIA has no effect on the look either.'],
  scene:{title:'A promise and what is behind it',frames:[
    {n:1,say:'A plain div with a click handler.',v:{'You hear':'Save','Tab reaches it':'no','Enter works':'no'}},
    {n:1,say:'role="button" changes what is announced, and nothing else.',v:{'You hear':'Save, button'}},
    {n:1,say:'tabindex="0" makes it reachable. Enter still does nothing.',v:{'Tab reaches it':'yes'}},
    {n:1,say:'A real <button> gives you all three without any extra code.',v:{'Enter works':'yes'}}]}
});
predictQuestion('html','Loading performance',{
  code:`<head>
  <script src="big.js"></script>
</head>
<body><h1>Leads</h1></body>`,
  ask:'big.js takes two seconds to download. When does the heading appear?',
  answers:['After about two seconds','At once','Only when the whole page is loaded'],correct:0,
  why:['The browser stops at the script, downloads it and runs it before it reads on.',
    'That is what defer does: the script is downloaded while the page is being read.',
    'It waits for the script, not for images and everything else.'],
  scene:{title:'Two seconds',nodes:['Browser','Server','Screen'],frames:[
    {n:2,say:'The browser reads the page from the top and meets a script.',m:['Browser','Server','GET big.js'],v:{Time:'0 s'}},
    {n:2,say:'It may not go on, because the script could change the page. The screen stays white.',m:['Browser','Browser','waiting','bad'],v:{Time:'1 s'}},
    {n:2,say:'The script arrives and runs.',m:['Server','Browser','big.js'],v:{Time:'2 s'}},
    {n:4,say:'Only now is the heading drawn.',m:['Browser','Screen','Leads'],v:{Time:'2 s'}},
    {n:2,say:'With defer the download happens on the side, and the heading is there at once.',m:['Browser','Screen','Leads'],v:{Time:'0.1 s, with defer'}}]}
});
predictQuestion('html','SVG and Canvas',{
  code:`<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="8"/></svg>
<canvas width="20" height="20"></canvas>`,
  ask:'Both draw a circle, 20 px wide. You stretch both to 200 px with CSS. Which one stays sharp?',
  answers:['The SVG','The canvas','Both'],correct:0,
  why:['SVG keeps the description "a circle with radius 8" and draws it again at any size.',
    'A canvas only has 20 × 20 coloured dots. Stretching makes the dots bigger.',
    'The canvas has forgotten that it was a circle.'],
  scene:{title:'Make them bigger',html:'<div class="row"><svg data-k="s" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="#0768a5"/></svg><img data-k="c" alt="" src="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 10 10\' shape-rendering=\'crispEdges\'%3E%3Cpath fill=\'%230768a5\' d=\'M3 1h4v1h1v1h1v4h-1v1h-1v1h-4v-1h-1v-1h-1v-4h1v-1h1z\'/%3E%3C/svg%3E"></div>',base:'.row{display:flex;gap:24px;align-items:center}',frames:[
    {n:1,say:'At 24 px you cannot tell them apart.',css:'svg,img{width:24px;height:24px}'},
    {n:2,say:'At 100 px the canvas shows its dots. The SVG on the left is drawn again and stays sharp.',css:'svg,img{width:100px;height:100px}'}]}
});
predictQuestion('html','Web Components',{
  code:`<style>p { color: red; }</style>

<p>Outside</p>
<lead-card>
  #shadow-root
    <p>Inside</p>
</lead-card>`,
  ask:'The page makes every p red. Which text is red?',
  answers:['Both','Only Inside','Only Outside'],correct:2,
  why:['Page rules stop at the border of a shadow root.',
    'The rule belongs to the page, so it applies to the page’s own paragraphs.',
    'The shadow root has its own styles. Page rules do not get in, and its own rules do not get out.'],
  scene:{title:'Where the rule stops',base:'p{font:18px sans-serif;margin:8px 0}.card{border:2px dashed #888;padding:6px 12px}',html:'<p class="out">Outside</p><div class="card"><p>Inside</p></div>',frames:[
    {n:1,say:'No colours yet. The dashed line is the border of the shadow root.',css:''},
    {n:3,say:'The page rule colours its own paragraph.',css:'.out{color:#c00}'},
    {n:6,say:'It does not reach inside the element.',css:'.out{color:#c00}.card{border-color:#0768a5;border-style:solid}'},
    {n:6,say:'A rule written inside the shadow root would colour only this paragraph.',css:'.out{color:#c00}.card p{color:#0768a5}'}]}
});

predictQuestion('css','Adding CSS and selectors',{
  code:`.card p { color: teal; }

<div class="card">
  <p>One</p>
  <section><p>Two</p></section>
</div>
<p>Three</p>`,
  ask:'Which paragraphs become teal?',
  answers:['One and Two','One','One, Two and Three'],correct:0,
  why:['A space means "somewhere inside", however deep.',
    'That would be .card > p. The > means: direct child only.',
    'Three is outside the card.'],
  scene:{title:'What the selector finds',base:'.card{border:2px solid #888;padding:8px 12px}section{border:1px dashed #888;padding:0 12px}p{font:17px sans-serif;margin:8px 0}',html:'<div class="card"><p>One</p><section><p>Two</p></section></div><p>Three</p>',frames:[
    {n:3,say:'First the browser looks for elements with the class card.',css:'.card{border-color:#0768a5;border-width:3px}'},
    {n:1,say:'Then every p inside, at any depth. Three is outside.',css:'.card p{color:#008080;font-weight:700}'},
    {n:1,say:'Compare .card > p: only the direct child.',css:'.card > p{color:#008080;font-weight:700}'}]},
  measure:[[1,"getComputedStyle($('section p')).color","rgb(0, 128, 128)"],[2,"getComputedStyle($('section p')).color!=='rgb(0, 128, 128)'",true]]
});
predictQuestion('css','The box model',{
  code:`.card {
  width: 200px;
  padding: 20px;
  border: 5px solid;
}`,
  ask:'box-sizing has its default value. How wide is the card on the page?',
  answers:['200 px','240 px','250 px'],correct:2,
  why:['That needs box-sizing: border-box. By default, width only means the content.',
    'You have the padding on both sides. Now add the border on both sides.',
    '200 + 20 + 20 + 5 + 5. Padding and border are added to the width.'],
  scene:{title:'Measure the card',html:'<div class="line"></div><div class="card" data-k="c">Asha</div>',base:'.line{width:200px;border-bottom:3px solid #c03;margin-bottom:8px}.card{background:#d9ecf8;border-color:#0768a5;font:16px sans-serif;box-sizing:content-box;width:200px}',frames:[
    {n:2,say:'width: 200px, the same as the red line.',css:''},
    {n:3,say:'Padding adds 20 px on each side. The card is 240 px wide now.',css:'.card{padding:20px}'},
    {n:4,say:'The border adds 5 px on each side: 250 px.',css:'.card{padding:20px;border:5px solid #0768a5}'},
    {n:1,say:'box-sizing: border-box makes 200 px the outside width. The content gets smaller instead.',css:'.card{padding:20px;border:5px solid #0768a5;box-sizing:border-box}'}]},
  measure:[[1,"box('.card').width",240],[2,"box('.card').width",250],[3,"box('.card').width",200]]
});
predictQuestion('css','Units',{
  code:`html { font-size: 16px; }
.card { font-size: 20px; }
.card h2 { font-size: 2em; }
.card p  { font-size: 1rem; }`,
  ask:'How large are the heading and the paragraph inside the card?',
  answers:['32 px and 16 px','40 px and 16 px','40 px and 20 px'],correct:1,
  why:['That would be 2rem. em uses the size of the surrounding element, which is 20 px here.',
    'em counts from the card, rem always counts from the root.',
    'The r in rem stands for root. The card’s 20 px do not matter for it.'],
  scene:{title:'Change the card',base:'h2,p{margin:4px 0;font-family:sans-serif}h2{font-size:2em}p{font-size:16px}.card{border:2px solid #0768a5;padding:8px 14px}',html:'<div class="card"><h2 data-k="h">2em</h2><p data-k="p">1rem</p></div>',frames:[
    {n:2,say:'The card is 20 px. 2em is 40 px, 1rem is 16 px.',css:'.card{font-size:20px}',v:{card:'20 px',heading:'40 px',paragraph:'16 px'}},
    {n:2,say:'Make the card 12 px. The heading shrinks with it. The paragraph does not.',css:'.card{font-size:12px}',v:{card:'12 px',heading:'24 px',paragraph:'16 px'}}]},
  measure:[[0,"getComputedStyle($('h2')).fontSize",'40px'],[1,"getComputedStyle($('h2')).fontSize",'24px'],[1,"getComputedStyle($('p')).fontSize",'16px']]
});
predictQuestion('css','Colors and fonts',{
  code:`body { color: navy; }
.note { color: gren; }

<p class="note">Saved</p>`,
  ask:'"gren" is a typing mistake. What colour is the text?',
  answers:['green','black','navy'],correct:2,
  why:['CSS does not correct mistakes.',
    'The line with the mistake is dropped, but another colour is still inherited.',
    'The browser skips a value it does not know. The paragraph then inherits navy from body.'],
  scene:{title:'Find the colour',base:'p{font:700 24px sans-serif;margin:6px 0}div{color:navy}',html:'<div><p class="note">Saved</p></div>',frames:[
    {n:2,say:'The browser reads color: gren. It knows no such colour and drops this line. There is no error message.',css:'.note{color:gren}'},
    {n:1,say:'Nothing is left for the paragraph itself, so it inherits navy.',css:'.note{color:gren}'},
    {n:2,say:'With the correct spelling, the rule counts.',css:'.note{color:green}'}]},
  measure:[[0,"getComputedStyle($('p')).color",'rgb(0, 0, 128)'],[2,"getComputedStyle($('p')).color",'rgb(0, 128, 0)']]
});
predictQuestion('css','Display: block, inline and none',{
  code:`.tag {
  width: 200px;
  height: 80px;
  background: gold;
}

<span class="tag">Hot</span>`,
  ask:'A span is an inline element. How big is the gold area?',
  answers:['200 × 80 px','200 px wide and one line high','Only as big as the word'],correct:2,
  why:['That needs display: inline-block or block.',
    'Both values are ignored, not just the height.',
    'Inline elements flow like text. width and height have no effect on them.'],
  scene:{title:'Change display',base:'.t{font:16px sans-serif}.tag{width:200px;height:80px;background:gold}',html:'<div class="t">Lead: <span class="tag" data-k="t">Hot</span> <span data-k="u">call today</span></div>',frames:[
    {n:1,say:'inline: the size is ignored.',css:''},
    {n:1,say:'inline-block: it stays in the line, but takes the size.',css:'.tag{display:inline-block}'},
    {n:1,say:'block: it gets a line of its own.',css:'.tag{display:block}'},
    {n:1,say:'none: it is gone and leaves no gap.',css:'.tag{display:none}'}]},
  measure:[[0,"box('.tag').width<60",true],[1,"box('.tag').width+'x'+box('.tag').height",'200x80'],[3,"box('.tag').width",0]]
});
predictQuestion('css','Flexbox',{
  code:`.bar {
  display: flex;
  flex-direction: column;
  height: 220px;
  justify-content: center;
}`,
  ask:'The direction is column. Where does justify-content: center put the items?',
  answers:['In the middle from left to right','In the middle both ways','In the middle from top to bottom'],correct:2,
  why:['That would be align-items here. The two swap their roles in a column.',
    'You need align-items: center as well for that.',
    'justify-content works along the main direction, and that runs downward now.'],
  scene:{title:'Turn the main direction',base:WEB_BOX+'.bar{display:flex;gap:8px;height:220px;border:2px dashed #888;padding:6px}',html:'<div class="bar"><div class="b" data-k="1">One</div><div class="b" data-k="2">Two</div></div>',frames:[
    {n:2,say:'display: flex puts the items in a row.',css:'.bar{align-items:flex-start}'},
    {n:5,say:'In a row, justify-content: center moves them to the middle from left to right.',css:'.bar{align-items:flex-start;justify-content:center}'},
    {n:3,say:'Now column. The main direction runs downward, so the same line centres from top to bottom.',css:'.bar{align-items:flex-start;justify-content:center;flex-direction:column}'},
    {n:5,say:'align-items: center works across it and centres from left to right.',css:'.bar{align-items:center;justify-content:center;flex-direction:column}'}]},
  measure:[[2,"box('[data-k=\"1\"]').left<20&&box('[data-k=\"1\"]').top>40",true],[3,"box('[data-k=\"1\"]').left>200",true]]
});
predictQuestion('css','Grid',{
  code:`.cards {
  display: grid;
  grid-template-columns: 100px 1fr 2fr;
  width: 400px;
}`,
  ask:'There is no gap. How wide is the last column?',
  answers:['200 px','267 px','300 px'],correct:0,
  why:['100 px are fixed. The other 300 px are 3 parts of 100 px, and the last column gets two.',
    'fr shares out what is left after the fixed columns, not the whole width.',
    'The 300 px are shared by both fr columns.'],
  scene:{title:'Share the space',base:WEB_BOX+'.cards{display:grid;width:400px;zoom:.5}.b{font-size:28px;border-width:4px}',html:'<div class="cards"><div class="b" data-k="1">A</div><div class="b" data-k="2">B</div><div class="b" data-k="3">C</div></div>',frames:[
    {n:3,say:'Three equal parts of 400 px. The picture is half size.',css:'.cards{grid-template-columns:1fr 1fr 1fr}',v:{Columns:['133','133','133']}},
    {n:3,say:'The first column is fixed at 100 px. The other two share the remaining 300 px.',css:'.cards{grid-template-columns:100px 1fr 1fr}',v:{Columns:['100','150','150']}},
    {n:3,say:'2fr gets twice as much as 1fr.',css:'.cards{grid-template-columns:100px 1fr 2fr}',v:{Columns:['100','100 ','200']}}]},
  measure:[[1,"box('[data-k=\"2\"]').width",75],[2,"box('[data-k=\"3\"]').width",100]]
});
predictQuestion('css','Responsive design and media queries',{
  code:`.cards { display: grid; grid-template-columns: 1fr; }

@media (min-width: 600px) {
  .cards { grid-template-columns: 1fr 1fr; }
}
@media (min-width: 900px) {
  .cards { grid-template-columns: 1fr 1fr 1fr; }
}`,
  ask:'The window is 1000 px wide. How many columns are there?',
  answers:['1','2','3'],correct:2,
  why:['The first rule always applies, but the later ones replace its value.',
    'This query is true as well, but the one after it also is, and the later rule wins.',
    'Both queries are true at 1000 px. With equal weight, the last rule counts.'],
  scene:{title:'Make the window wider',base:WEB_BOX+'.cards{display:grid;gap:8px}',html:'<div class="cards"><div class="b" data-k="1">A</div><div class="b" data-k="2">B</div><div class="b" data-k="3">C</div></div>',frames:[
    {n:1,w:200,say:'A phone. No query is true, so there is one column.',css:'.cards{grid-template-columns:1fr}',v:{Window:'375 px','True queries':[]}},
    {n:4,w:340,say:'From 600 px the first query is true: two columns.',css:'.cards{grid-template-columns:1fr 1fr}',v:{Window:'700 px','True queries':['600 px']}},
    {n:7,w:560,say:'At 1000 px both are true. The last one wins: three columns.',css:'.cards{grid-template-columns:1fr 1fr 1fr}',v:{Window:'1000 px','True queries':['600 px','900 px']}}]}
});
predictQuestion('css','Positioning',{
  code:`.badge { position: absolute; top: 0; right: 0; }

<div class="page">
  <div class="card">
    <span class="badge">New</span>
  </div>
</div>`,
  ask:'The card has no position set. Where does the badge go?',
  answers:['To the corner of the card','To the corner of the page','It stays in the text'],correct:1,
  why:['That needs position: relative on the card.',
    'It looks upward for an element with a position. If there is none, it uses the page.',
    'absolute takes it out of the text.'],
  scene:{title:'Who holds the badge?',base:'.page{position:relative;border:2px dashed #888;padding:44px 30px 24px;max-width:420px;font:16px sans-serif}.card{border:2px solid #0768a5;padding:22px;width:200px;background:#eef6fb}.badge{background:#a31383;color:#fff;padding:3px 10px;border-radius:4px}',html:'<div class="page">page<div class="card">card <span class="badge" data-k="b">New</span></div></div>',frames:[
    {n:5,say:'Without position, the badge stands in the text.',css:''},
    {n:1,say:'absolute: it looks for the nearest parent with a position. The card has none, so it goes to the page.',css:'.badge{position:absolute;top:0;right:0}'},
    {n:4,say:'position: relative on the card makes the card its reference.',css:'.card{position:relative}.badge{position:absolute;top:0;right:0}'}]},
  measure:[[1,"box('.badge').right>box('.card').right+50",true],[2,"Math.round(box('.card').right-box('.badge').right)",2]]
});
predictQuestion('css','Specificity and the cascade',{
  code:`.btn { color: white; }
#save { color: gold; }
.toolbar .btn { color: black; }

<div class="toolbar">
  <button id="save" class="btn">Save</button>
</div>`,
  ask:'All three rules match. What colour is the text?',
  answers:['gold','white','black'],correct:0,
  why:['An id is stronger than any number of classes. The order in the file does not matter then.',
    'One class is the weakest of the three.',
    'It comes last, and two classes beat one. But an id beats both.'],
  scene:{title:'Which rule wins?',base:'button{font:700 20px sans-serif;background:#4a6a80;padding:12px 24px;border:0;border-radius:6px}',html:'<div class="toolbar"><button id="save" class="btn">Save</button></div>',frames:[
    {n:1,say:'One class.',css:'.btn{color:white}',v:{Strongest:'0 ids, 1 class'}},
    {n:3,say:'Two classes beat one.',css:'.btn{color:white}.toolbar .btn{color:black}',v:{Strongest:'0 ids, 2 classes'}},
    {n:2,say:'One id beats both, although it stands earlier in the file.',css:'.btn{color:white}#save{color:gold}.toolbar .btn{color:black}',v:{Strongest:'1 id, 0 classes'}}]},
  measure:[[2,"getComputedStyle($('button')).color",'rgb(255, 215, 0)']]
});
predictQuestion('css','Transitions',{
  code:`.panel { display: none; transition: all 300ms; }
.panel.open { display: block; }`,
  ask:'The class open is added. What do you see?',
  answers:['The panel fades in','The panel slides open','The panel is there at once'],correct:2,
  why:['That needs opacity to change from 0 to 1. Only display changes here.',
    'A slide needs a size or a transform that changes.',
    'There is nothing between none and block, so the browser cannot show steps in between.'],
  scene:{title:'What can be shown in steps?',base:WEB_BOX+'.b{width:200px}',html:'<div class="b" data-x>Panel</div>',frames:[
    {n:1,say:'display: none. Nothing to see.',css:'.b{display:none}'},
    {n:2,say:'display: block. It appears at once, without a transition.',css:'.b{display:block}'},
    {n:1,say:'opacity has values in between. At 100 ms the panel is a third visible …',css:'.b{opacity:.33}',v:{Time:'100 ms',opacity:'0.33'}},
    {n:1,say:'… at 200 ms two thirds …',css:'.b{opacity:.66}',v:{Time:'200 ms',opacity:'0.66'}},
    {n:1,say:'… and at 300 ms completely.',css:'.b{opacity:1}',v:{Time:'300 ms',opacity:'1'}}]}
});
predictQuestion('css','Tailwind CSS',{
  code:`<div class="p-6 md:p-2">Leads</div>`,
  ask:'Tailwind’s md starts at 768 px. How much padding is there on a phone?',
  answers:['p-2, because md comes last','Both added together','p-6'],correct:2,
  why:['md:p-2 counts only from 768 px up.',
    'Both set the same property, so one of them wins.',
    'A class without a prefix counts everywhere. The prefix means "from this width up", not "on small screens".'],
  scene:{title:'Phone and desktop',base:WEB_BOX,html:'<div class="b" data-k="b">Leads</div>',frames:[
    {n:1,w:190,say:'On a phone only p-6 counts: 24 px.',css:'.b{padding:24px}',v:{Window:'375 px',Counts:['p-6']}},
    {n:1,w:420,say:'From 768 px up, md:p-2 replaces it: 8 px.',css:'.b{padding:8px}',v:{Window:'1024 px',Counts:['md:p-2']}}]}
});
predictQuestion('css','Custom properties and themes',{
  code:`:root { --accent: teal; }
.dark { --accent: gold; }
h2 { color: var(--accent); }

<h2>One</h2>
<div class="dark"><h2>Two</h2></div>`,
  ask:'h2 has only one rule. What colours are the headings?',
  answers:['teal and teal','teal and gold','gold and gold'],correct:1,
  why:['var() is looked up for each heading separately.',
    'Each heading takes --accent from its nearest parent that sets it.',
    'The gold only counts inside .dark.'],
  scene:{title:'Look upward',base:':host{--accent:teal}h2{font:700 24px sans-serif;margin:6px 0;color:var(--accent)}.dark{background:#222;padding:6px 14px;border-radius:6px}',html:'<h2>One</h2><div class="dark"><h2>Two</h2></div>',frames:[
    {n:1,say:'Only the root sets --accent. Both headings find teal.',css:''},
    {n:2,say:'.dark sets its own value. The heading inside finds gold first.',css:'.dark{--accent:gold}'},
    {n:1,say:'Change the root, and only the first heading follows.',css:':host{--accent:#a31383}.dark{--accent:gold}'}]},
  measure:[[1,"getComputedStyle($('.dark h2')).color",'rgb(255, 215, 0)'],[1,"getComputedStyle($('h2')).color",'rgb(0, 128, 128)']]
});
predictQuestion('css','Keyframe animations',{
  code:`.dot { animation: move 1s; }

@keyframes move {
  to { transform: translateX(200px); }
}`,
  ask:'The animation runs once. Where is the dot after one second?',
  answers:['200 px to the right','Back at the start','In the middle'],correct:1,
  why:['That needs animation-fill-mode: forwards.',
    'When the animation ends, its styles no longer count, and the dot jumps back.',
    'It passes the middle after about half a second.'],
  scene:{title:'One second',base:'.track{width:270px;border-bottom:2px solid #888}.dot{width:40px;height:40px;border-radius:50%;background:#0768a5}',html:'<div class="track"><div class="dot" data-k="d"></div></div>',frames:[
    {n:1,say:'The start.',css:'',v:{Time:'0 s'}},
    {n:4,say:'The animation moves the dot to 200 px.',css:'.dot{transform:translateX(200px)}',v:{Time:'1 s'}},
    {n:1,say:'The animation is over and its styles are gone. The dot jumps back.',css:'',v:{Time:'just after 1 s'}},
    {n:1,say:'animation: move 1s forwards keeps the last state.',css:'.dot{transform:translateX(200px)}',v:{Time:'with forwards'}}]}
});
predictQuestion('css','CSS architecture',{
  code:`/* lead-card.css */
.title { font-size: 14px; }

/* settings.css, loaded later */
.title { font-size: 28px; }`,
  ask:'Both files are loaded on every page. How large is the title on a lead card?',
  answers:['14 px, because it is in the card’s file','28 px','It depends on the page'],correct:1,
  why:['CSS does not know about files. All rules end up in one list.',
    'Same selector, so the later rule wins everywhere. A name such as .lead-card__title avoids the clash.',
    'Both files are always loaded, so the result is the same everywhere.'],
  scene:{title:'Two people, one name',base:WEB_BOX+'.b{width:260px}.title{font-family:sans-serif;font-weight:700}',html:'<div class="b"><div class="title" data-k="t">Asha</div>New lead</div>',frames:[
    {n:2,say:'The card looks as planned.',css:'.title{font-size:14px}'},
    {n:5,say:'Someone builds the settings page and also uses .title. Your card changes.',css:'.title{font-size:28px}'},
    {n:2,say:'With .lead-card__title both can work without disturbing each other.',css:'.title{font-size:14px}'}]},
  measure:[[1,"getComputedStyle($('.title')).fontSize",'28px']]
});
predictQuestion('css','Container queries and cascade layers',{
  code:`.slot { container-type: inline-size; }

@container (min-width: 300px) {
  .card { flex-direction: row; }
}`,
  ask:'The window is 1200 px wide. The card sits in a 250 px side column. Is the rule used?',
  answers:['No, because the column is too narrow','Yes, because the window is wide enough','Yes, in every container'],correct:0,
  why:['The container is 250 px wide, so the card keeps its narrow layout, however wide the window is.',
    'That would be @media. @container looks at the parent, not at the window.',
    'Each container is checked on its own.'],
  scene:{title:'The same card in two places',base:WEB_BOX+'.row{display:flex;gap:12px;align-items:flex-start;max-width:none}.slot{container-type:inline-size;border:2px dashed #888;padding:6px}.card{display:flex;flex-direction:column;gap:6px}@container (min-width:200px){.card{flex-direction:row}}',html:'<div class="slot" data-k="s"><div class="card"><div class="b" data-k="a">Photo</div><div class="b" data-k="b">Asha</div></div></div>',frames:[
    {n:1,say:'A narrow column. The card puts its parts below each other.',css:'.slot{width:150px}',v:{Column:'narrow'}},
    {n:3,say:'Move the card to a wide column. The window has not changed, but the card uses the space.',css:'.slot{width:240px}',v:{Column:'wide'}}]},
  measure:[[0,"box('[data-k=b]').top>box('[data-k=a]').top",true],[1,"box('[data-k=b]').top===box('[data-k=a]').top",true]]
});
predictQuestion('css','Rendering performance',{
  code:`.a { transition: left 300ms; }       /* left: 0 → 200px */
.b { transition: transform 300ms; }  /* translateX(0 → 200px) */`,
  ask:'Both boxes move 200 px. Which one makes the browser work out the layout again in every frame?',
  answers:['Both','b','a'],correct:2,
  why:['They look the same, but they are very different amounts of work.',
    'transform moves the finished picture. The layout stays as it is.',
    'left belongs to layout, so positions are calculated again about 18 times in 300 ms.'],
  scene:{title:'Work for each frame',frames:[
    {n:1,say:'left changes. The browser calculates positions …',v:{'left needs':['layout']}},
    {n:1,say:'… paints the result …',v:{'left needs':['layout','paint']}},
    {n:1,say:'… and puts it on the screen. All three steps, in every frame.',v:{'left needs':['layout','paint','put on screen']}},
    {n:2,say:'transform only needs the last step. The box was painted before and is just moved.',v:{'transform needs':['put on screen']}}]}
});
