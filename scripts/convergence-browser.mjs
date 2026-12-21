import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const base=process.env.PHI_LAB_URL||'http://127.0.0.1:4173';
const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true,reducedMotion:'reduce'}),offsite=[],errs=[];
 await page.route('**/*',route=>{
  const uri=route.request().url();if(new URL(uri).origin===new URL(base).origin)return route.continue();
  offsite.push(uri);return route.abort();
 });
 page.on('pageerror',e=>errs.push(e.message));
 await page.goto(base);
 const s=page.getByRole('region',{name:'Recursive Observatory'});
 const choose=async k=>s.getByLabel('Research station').selectOption(k);
 const run=async()=>{const button=s.getByRole('button',{name:'Compute station fixture'});await button.focus();await page.keyboard.press('Enter');
  await s.getByText('Local fixture complete.').waitFor();return JSON.parse(await s.getByTestId('convergence-result').textContent());};
 await s.getByLabel('Incidence solid').selectOption('hexakis');
 const m=await run();assert.equal(m.geometry.F,120);
 await s.getByRole('img',{name:/62 vertices/}).waitFor();
 await choose('observations');assert.ok((await run()).truthError<.1);
 await s.getByText('Enable all sensor lenses').click();assert.equal((await run()).fit.status,'AMBIGUOUS');
 await choose('lift');assert.equal((await run()).empirical,'BLOCKED_SOURCE');
 const waiting=page.waitForEvent('download');await s.getByRole('button',{name:'Export station evidence'}).click();
 const file=await waiting;assert.equal(file.suggestedFilename(),'phiconvergence-lift.json');
 const j=JSON.parse(await readFile(await file.path(),'utf8'));assert.equal(j.authority,'NONE');
 await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
 await choose('memory');assert.equal((await run()).length,3);
 await choose('recurrence');await s.getByRole('button',{name:'Advance experiment'}).click();
 await s.getByText('Local fixture complete.').waitFor();
 assert.equal(JSON.parse(await s.getByTestId('convergence-result').textContent()).scalar.index,-7);
 await s.getByRole('button',{name:'Reset observatory'}).click();await s.getByText('Reset to initial controls.').waitFor();
 assert.deepEqual(errs,[]);assert.deepEqual(offsite,[]);
 console.log('Convergence smoke: actual engine states, keyboard, no off-origin requests, export, reset and mobile width passed');
}finally{await browser.close();}
