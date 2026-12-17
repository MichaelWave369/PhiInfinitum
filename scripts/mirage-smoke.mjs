// Run against the built preview, not the source tree. No remote navigation.
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
try {
  const context=await browser.newContext({viewport:{width:1280,height:900}});
  const page=await context.newPage();
  const url=new URL(process.env.MIRAGE_URL||process.env.PHI_LAB_URL||'http://127.0.0.1:4173/');
  if(url.hostname!=='127.0.0.1'&&url.hostname!=='localhost')throw Error('Local preview required');
  const blocked=[];
  await page.route('**/*', route=>{const u=new URL(route.request().url());if(u.origin!==url.origin){blocked.push(u.origin);return route.abort();}return route.continue();});
  await page.goto(url.href);
  const lab=page.getByRole('region',{name:'PhiMirage Observatory'});
  await lab.getByRole('heading',{name:'First Reflection'}).waitFor();
  assert.equal(await lab.getByRole('button',{name:'Up Mirage pocket',exact:true}).count(),1);
  assert.ok(await lab.getByRole('button',{name:'Up Mirage pocket',exact:true}).isDisabled());
  assert.match(await lab.innerText(),/Confluence · unique/);
  const boxes=lab.getByRole('checkbox');
  await boxes.nth(1).uncheck();assert.match(await lab.innerText(),/Confluence · ambiguous/);
  await boxes.nth(1).check();assert.match(await lab.innerText(),/Confluence · unique/);
  await lab.getByLabel('Fixture').selectOption('conflict');assert.match(await lab.innerText(),/Confluence · inconsistent/);
  await lab.getByRole('button',{name:'Reveal canonical state'}).click();assert.match(await lab.innerText(),/2, 3, 5/);
  await lab.getByRole('button',{name:'Prepare receipt'}).click();await lab.getByRole('button',{name:'Download JSON'}).waitFor();
  await page.waitForFunction(()=>document.querySelector('.mirage-digest')?.textContent.includes('SHA-256'));
  await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.querySelector('.mirage').scrollWidth<=document.querySelector('.mirage').clientWidth+1),true);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
  assert.deepEqual(blocked,[]);
  console.log('PASS: Mirage fixture controls, fault, receipt preparation, narrow layout, local-only requests');
}finally{await browser.close();}
