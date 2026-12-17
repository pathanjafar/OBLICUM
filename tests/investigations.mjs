import assert from 'node:assert/strict';

import ts from '../tools/typescript.mjs';
import { loadCurriculumContext } from './helpers/load-site.mjs';

async function checkReactExamples(browser) {
  const {run}=loadCurriculumContext(['study-examples.js']);
  const {effects,reconcile,hooks}=run('studyExamples');
  const page=await browser.newPage();
  page.setDefaultTimeout(15000);
  try {
    await page.setContent('<div id="app"></div>');
    for (const file of ['react','react-dom']) {
      await page.addScriptTag({path:'vendor/react/'+file+'.production.min.js'});
    }
    const code = `
      const {useState,useEffect,useRef,useMemo,useCallback,useReducer,useContext}=React;
      const root=ReactDOM.createRoot(document.querySelector('#app'));
      const Currency=React.createContext('USD');
      const log=[];
      const connect=room=>{ log.push('join '+room); return { close:()=>log.push('leave '+room) }; };
      const save=value=>log.push(value);
      ${effects.code}
      ${reconcile.code}
      ${hooks.code}
      const render = element=>ReactDOM.flushSync(()=>root.render(element));
      window.change=room=>render(room ? <Room room={room}/> : null);
      window.rows=ids=>render(<List rows={ids.map(id=>({id,name:id}))}/>);
      window.cart=()=>render(<Cart/>);
      window.events=log;
    `;
    await page.addScriptTag({content:ts.transpileModule(code,{compilerOptions:{
      target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.React
    }}).outputText});
    await page.evaluate(()=>{ change('A'); change('A'); change('B'); change(null); });
    assert.deepEqual(await page.evaluate(()=>window.events),['join A','leave A','join B','leave B']);
    await page.evaluate(()=>rows(['A','B']));
    await page.locator('input').first().fill('Ada');
    await page.evaluate(()=>rows(['B','A']));
    assert.deepEqual(await page.locator('input').evaluateAll(els=>els.map(el=>el.value)),['B','Ada']);
    await page.evaluate(()=>cart());
    assert.equal(await page.innerText('button'),'USD 5');
    assert.equal(await page.title(),'5');
    await page.click('button');
    assert.equal(await page.evaluate(()=>window.events.at(-1)),5);
    console.log('Browser: React effect cleanup, keyed edits and cart mount passed');
  } finally {
    await page.close();
  }
}

async function verifyReactPreview(page,key) {
  await page.click('[data-mount]');
  await page.waitForSelector('[data-mount]:enabled',{timeout:25000});
  const message = await page.innerText('.study-react p');
  assert.ok(!message.includes('unavailable'),key+' '+message);
  // Bring the newly inserted frame on screen before Chromium checks its animation frames.
  await page.locator('.study-react iframe').scrollIntoViewIfNeeded();
  const root=page.frameLocator('.study-react iframe').locator('#typed-root');
  await root.locator(':scope > *').first().waitFor({state:'visible'});
  const button=root.locator('button').first();
  const input=root.locator('input').first();
  switch (key) {
    case 'layout':
      await button.click();
      await root.getByText('160px').waitFor();
      break;
    case 'ids':
      await root.getByText('Delivery',{exact:true}).click();
      assert.ok(await root.locator('input').last().evaluate(el=>el.matches(':focus')));
      break;
    case 'handle':
      await input.fill('JS');
      await button.click();
      assert.ok(await input.evaluate(el=>el.matches(':focus')));
      assert.equal(await input.inputValue(),'JS');
      break;
    case 'external':
      await button.click();
      await root.getByText('2 seats').first().waitFor();
      assert.equal(await root.getByText('2 seats').count(),2);
      break;
    case 'classes':
      await button.click();
      await root.getByText('Count 2').waitFor();
      break;
    case 'patterns':
      await button.click();
      await root.getByText('React',{exact:true}).waitFor();
      break;
    case 'compound':
      await button.click();
      await root.getByText('Trace the queue.').waitFor();
      assert.equal(await root.locator('button[aria-expanded=true]').count(),1);
      break;
    case 'fiber':
      await input.fill('Rea');
      await root.getByText('React',{exact:true}).waitFor();
      break;
    default: throw Error('Missing React interaction for '+key);
  }
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),key+' preview overflow');
}

export async function checkInvestigations(browser, base) {
  await checkReactExamples(browser);
  const page = await browser.newPage({ viewport:{width:375,height:810}, reducedMotion:'reduce' });
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{ if(message.type()==='error')errors.push(message.text()); });
  try {
    await page.goto(base+'?course=roadmap-javascript&lesson=18');
    await page.click('.lesson-insight a[href*="explore-promises"]');
    await page.waitForSelector('.lab-frame');
    const topics = await page.evaluate(()=>investigations.map(x=>({url:studyUrl(x.slug,x.id),key:x.key})));
    for(const {url,key} of topics) {
      await page.goto(base+url);
      await page.waitForSelector('.lab-current');
      await page.selectOption('[data-scenario]',{index:1});
      await page.click('[data-forward]');
      assert.match(await page.innerText('.lab-frame'),/Step 2 of/);
      await page.click('[data-back]');
      await page.click('[data-play]');
      await page.click('[data-play]');
      await page.click('[data-reset]');
      assert.match(await page.innerText('.lab-frame'),/Step 1 of/);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),key+' overflow');
      if (url.includes('explore-react-')) await verifyReactPreview(page,key);
      const steps=page.locator('.lab-flow [data-jump]');
      const stepCount=await steps.count();
      if (stepCount) {
        assert.equal(await steps.first().getAttribute('aria-current'),'step',key);
        await page.click('[data-play]');
        await steps.last().press('Enter');
        assert.equal(await steps.last().getAttribute('aria-current'),'step',key);
        assert.equal(await page.innerText('[data-play]'),'Play',key);
        assert.ok(await page.isDisabled('[data-forward]'),key);
        assert.ok((await page.innerText('.lab-frame')).startsWith('Step '+stepCount+' of '+stepCount),key);
        if (key==='transaction') {
          assert.match(await page.textContent('[data-expected]'),/11000/);
          await page.selectOption('[data-scenario]',{index:2});
          assert.equal(await steps.count(),3);
          assert.match(await page.textContent('[data-expected]'),/Sold out/);
          assert.equal(await steps.first().getAttribute('aria-current'),'step');
          await page.click('.study-depth summary');
          assert.ok(await page.locator('.study-depth p').first().isVisible());
          assert.equal(await page.locator('[data-run]').count(),0);
        }
        await page.click('[data-reset]');
        assert.equal(await steps.first().getAttribute('aria-current'),'step',key);
      }
      if (await page.locator('.study-sandbox').count()) {
        await page.click('.study-sandbox summary');
        const count = await page.locator('[data-scenario] option').count();
        for(let i=0;i<count;i++) {
          await page.selectOption('[data-scenario]',{index:i});
          await page.click('[data-run]');
          await page.waitForSelector('[data-run]:enabled');
          assert.equal(await page.textContent('[data-result-log]'),await page.textContent('[data-expected]'),key+' mode '+i);
        }
        if(key==='copy') {
          await page.fill('.study-sandbox textarea','console.log(42)');
          await page.click('[data-run]');
          await page.waitForSelector('[data-run]:enabled');
          assert.equal(await page.innerText('[data-result-log]'),'42');
          await page.click('[data-restore]');
          assert.match(await page.inputValue('.study-sandbox textarea'),/draft.first/);
        }
      }
      if(key==='three') {
        if(await page.evaluate(()=>!!document.createElement('canvas').getContext('webgl2'))) {
          await page.selectOption('[name=geometry]','Torus');
          await page.selectOption('[name=surface]','Wireframe');
          await page.locator('.scene-options input').last().press('ArrowRight');
          await page.click('.scene-options [type=reset]');
          assert.equal(await page.inputValue('[name=geometry]'),'Cube');
          console.log('Browser: Three.js WebGL scene controls passed');
        } else {
          assert.match(await page.innerText('.study-scene'),/WebGL 2/);
          console.log('Browser: WebGL 2 unavailable, verified fallback');
        }
      }
      if(key==='rendering') {
        await page.locator('input[type=range]').first().press('ArrowRight');
        assert.equal(await page.locator('.study-lab output').first().innerText(),'90 ms');
      }
    }
    await page.goto(base+'?course=roadmap-react&lesson=20');
    await page.click('.lesson-insight details summary');
    await page.click('.lesson-insight a[href*="explore-next-stream"]');
    await page.waitForSelector('.lab-frame');
    await page.locator('input[type=range]').first().press('ArrowRight');
    await page.click('[data-forward]');
    await page.click('[data-forward]');
    await page.click('[data-forward]');
    assert.match(await page.innerText('.lab-frame'),/210 ms/);
    assert.ok(await page.evaluate(()=>typeof nextStudyExamples==='object' && typeof reactStudyExamples==='undefined'));
    await page.setViewportSize({width:1280,height:900});
    await page.click('#theme');
    await page.goto(base+'?view=tree&track=roadmap-javascript');
    await page.fill('.kt-search input','Closures and lexical scope');
    await page.click('.kt-current .kt-topic');
    await page.waitForSelector('.kt-path');
    await page.click('.kt-source');
    await page.waitForSelector('.lab-frame');
    assert.equal(await page.getAttribute('html','data-theme'),'dark');
    await page.locator('[data-snippet]').filter({hasText:'3'}).click();
    await page.waitForSelector('#study-feedback[data-result=wrong]');
    await page.locator('[data-snippet]').filter({hasText:'1'}).click();
    await page.waitForSelector('#study-feedback[data-result=right]');
    await page.reload();
    await page.waitForSelector('#study-state');
    assert.match(await page.innerText('#study-state'),/Solved/);
    assert.equal(await page.evaluate(()=>localStorage.getItem('orbit-school.completed.roadmap-javascript')),null);
    await page.goto(base+'?view=tree&track=roadmap-javascript');
    await page.fill('.kt-search input','Closures and lexical scope');
    await page.waitForSelector('.kt-current .kt-kind');
    assert.match(await page.innerText('.kt-current .kt-kind'),/solved/i);
    await page.click('[data-action="reset"]');
    assert.equal(await page.inputValue('.kt-search input'),'');
    await page.setViewportSize({width:375,height:812});
    await page.click('[data-action="outline"]');
    await page.fill('.kt-search input','Closures and lexical scope');
    await page.press('.kt-search input','Enter');
    await page.waitForSelector('.kt-sample code');
    await page.click('[data-action="reader"]');
    assert.match(await page.innerText('.kt-sample code'),/makeCounter/);
    await page.locator('.kt-extra summary').filter({hasText:'Expected output'}).click();
    assert.match(await page.innerText('.kt-extra pre'),/1 2 1/);
    await page.reload();
    await page.waitForSelector('.kt-practice');
    assert.equal(await page.getAttribute('[data-action="outline"]','aria-pressed'),'true');
    await page.click('[data-action="close"]');
    await page.click('[data-action="expand"]');
    await page.click('.kt-outline [data-node="module-1"] .kt-row-title');
    await page.click('[data-action="focus"]');
    await page.click('[data-action="map"]');
    await page.waitForSelector('.kt-root[data-node="module-1"]');
    await page.click('[data-action="full"]');
    await page.waitForSelector('.kt-root[data-node="course"]');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(errors,[]);
    console.log('Browser: '+topics.length+' investigations, mobile, dark theme, tree and independent recall passed');
  } finally {
    await page.close();
  }
}
