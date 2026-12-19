import assert from 'node:assert/strict';

export async function checkTutor(browser,base) {
  const page = await browser.newPage({serviceWorkers:'block'});
  page.setDefaultTimeout(8000);
  const requests = [], errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/api/chat',route=>{
    const data = route.request().postDataJSON();
    requests.push(data);
    const events = data.question === 'simulate error'
      ? [{error:'busy'}] : [{text:'Example <img src=x>\n'},{text:'```js\nsetCount(3)\n```'},{done:true}];
    return route.fulfill({contentType:'application/x-ndjson',body:events.map(e=>JSON.stringify(e)+'\n').join('')});
  });
  const input = page.locator('#tutor textarea');
  try {
    await page.goto(base);
    await page.click('#tutor-open');
    await page.fill('#tutor textarea','General draft');
    await page.click('#catalog-link');
    assert.equal(await input.inputValue(),'General draft');
    await page.evaluate(()=>navigateTo('?view=tree&track=full-stack&topic=21-machine-learning'));
    assert.equal(await page.textContent('#tutor-topic'),'Machine Learning');
    const left = await page.locator('#tutor').boundingBox();
    assert.ok(left.x < 50);
    await page.click('#tutor [data-dock]');
    assert.ok((await page.locator('#tutor').boundingBox()).x > left.x);
    await page.click('#tutor [data-dock]');
    await input.fill('What is this?');
    await input.press('Enter');
    await page.waitForSelector('.tutor-answer pre');
    assert.match(requests[0].context,/Machine Learning/);
    assert.equal(requests[0].engine,'nano');
    await page.selectOption('#tutor select','minimax');
    assert.equal(await page.locator('.tutor-answer img').count(),0);
    await input.fill('Another example?');
    await input.press('Enter');
    await page.waitForSelector('.tutor-answer:nth-child(4) pre');
    assert.equal(requests[1].history.length,1);
    assert.equal(requests[1].engine,'minimax');
    await page.click('#tutor [data-hide]');
    await page.click('.kt-panel .kt-source');
    await page.waitForSelector('.topic-reader');
    await page.click('#tutor-open');
    assert.equal(await page.locator('.tutor-answer').count(),2);
    await page.evaluate(()=>navigateTo('?course=roadmap-react&lesson=3'));
    assert.match(await page.textContent('#tutor-topic'),/useState/);
    assert.equal(await page.locator('.tutor-answer').count(),0);
    await page.setViewportSize({width:375,height:720});
    await page.click('#theme');
    await page.click('#tutor [data-size]');
    assert.equal(await page.locator('#tutor').evaluate(el=>el.clientWidth),375);
    await page.setInputFiles('#tutor input[type=file]',{name:'example.png',mimeType:'image/png',
      buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2N/8AAAAASUVORK5CYII=','base64')});
    await page.waitForSelector('.tutor-image img');
    await input.fill('simulate error');
    await input.press('Enter');
    await page.waitForSelector('#tutor [role=status]:has-text("busy")');
    assert.match(requests[2].image,/^data:image\/png;base64,/);
    assert.equal(await input.inputValue(),'simulate error');
    await page.click('#tutor [data-clear]');
    await page.keyboard.press('Escape');
    await page.waitForSelector('#tutor-open');
    assert.deepEqual(errors,[]);
    console.log('Browser: global tutor, course and tree context, follow-ups, images, recovery and mobile passed');
  } finally { await page.close(); }
}
