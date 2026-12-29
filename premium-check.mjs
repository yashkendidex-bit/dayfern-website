// Local browser acceptance test for Dayfern v2. Stops immediately if served the previous edition.
// Usage: node premium-check.mjs http://127.0.0.1:<confirmed-port> [--axe] [--shots]
// Browser tooling is resolved from existing local packages only; nothing is installed.
// Optional DAYFERN_QA_MODULE_ROOT points to an existing directory containing node_modules.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
const here = dirname(fileURLToPath(import.meta.url))
const args = process.argv.slice(2)
const originArg = args.find(s=>!s.startsWith('--'))
if(!originArg) throw Error('Pass the confirmed v2 preview URL explicitly (loopback only).')
const originUrl = new URL(originArg)
if (!['127.0.0.1', 'localhost','[::1]'].includes(originUrl.hostname) || !['http:', 'https:'].includes(originUrl.protocol) || originUrl.username || originUrl.password) throw Error('Only a loopback origin is allowed')
const base = originUrl.origin
const roots = [here, process.env.DAYFERN_QA_MODULE_ROOT, resolve(here,'../saas')].filter(Boolean)
function loadLocal(name) {
  for(const dir of roots) {
    const req = createRequire(join(dir,'package.json'))
    try {const file=req.resolve(name); console.log('QA tooling (read-only):', file); return req(file)} catch {}
  }
  throw Error('No local ' + name + '; point DAYFERN_QA_MODULE_ROOT at your existing test-tool installation.')
}
const {chromium} = loadLocal('playwright')
const axe = args.includes('--axe') ? loadLocal('@axe-core/playwright').AxeBuilder : null
const out=join(here,'tests','artifacts-premium')
mkdirSync(out,{recursive:true})
const shots = args.includes('--shots') ? out : null
const featureNames=['today','tasks','focus','routines','memory','assistant']
const guideNames=['return-after-a-call','plan-a-busy-day','shorter-morning','sort-a-brain-dump']
const routes=['/','/pricing','/features',...featureNames.map(x=>'/features/'+x),'/guides',...guideNames.map(x=>'/guides/'+x),'/method','/help']
const routeFilter=args.find(s=>s.startsWith('--routes='))?.slice(9).split(',')
const widthFilter=args.find(s=>s.startsWith('--widths='))?.slice(9).split(',').map(Number)
const selectedRoutes=routeFilter ? routes.filter(x=>routeFilter.includes(x)) : routes
const sizes=[[1440,900],[390,844],[320,690]].filter(([w])=>!widthFilter || widthFilter.includes(w))
assert.ok(selectedRoutes.length && sizes.length,'No matching routes or viewport widths')
const issues = []
let passed=0, scans=0, syntheticSignups=0
const scanRecords=[]
const record=(where, what)=>{ const msg = where + ': ' + String(what).split('\n').slice(0,3).join(' '); issues.push(msg); console.error('FAIL',msg) }
async function test(name, fn) {try {await fn(); passed++; console.log('PASS',name)}catch(e){record(name,e?.message??e)}}
const browserOptions={headless:true}
const executable = chromium.executablePath()
if (existsSync(executable)) browserOptions.executablePath=executable
const browser=await chromium.launch(browserOptions)
try {
  for(const [width,height] of sizes) {
    const ctx=await browser.newContext({viewport:{width,height},reducedMotion:width<500?'reduce':'no-preference',hasTouch:width<500,serviceWorkers:'block'})
    const p=await ctx.newPage()
    p.setDefaultTimeout(8500)
    p.setDefaultNavigationTimeout(14000)
    let current = 'bootstrap', mocked=[], allowMock=false
    const label=()=>width+' '+current
    // The form test below can exercise a synthetic success without touching even local D1.
    await ctx.route('**/*',async r=>{
      const req=r.request(), url=new URL(req.url())
      if (!/^https?:$/.test(url.protocol)) return r.continue()
      if (url.origin!==base) {record(label(),'external request blocked: '+url.origin+url.pathname);return r.abort()}
      if (req.method()==='POST' && url.pathname==='/api/early-access' && allowMock) {
        syntheticSignups++; mocked.push(req.postDataJSON()); return r.fulfill({status:200,contentType:'application/json',body:'{"ok":true}'})
      }
      if(!['GET','HEAD','OPTIONS'].includes(req.method())){record(label(),'unexpected mutation blocked '+req.method()+' '+url.pathname);return r.abort()}
      return r.continue()
    })
    p.on('pageerror',e=>record(label(),'uncaught: '+e.message))
    p.on('console',m=>{if(m.type()==='error') record(label(),'console: '+m.text())})
    p.on('response',r=>{if(r.url().startsWith(base) && r.status()>=400) record(label(),r.status()+' '+new URL(r.url()).pathname)})
    const goto=async path=>{current=path; const r=await p.goto(base+path,{waitUntil:'load'});assert.equal(r?.status(),200);await p.evaluate(()=>document.fonts.ready);await p.locator('h1').first().waitFor()}
    const tick=()=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
    await goto('/')
    assert.equal(await p.locator('body.premium-site .premium-optics .premium-art img[src$="/prism-fold.webp"]').count(),1,'Stopped: preview is not the v2 Daylight Optics build.')
    async function verifyArt(img,file) {
      assert.match(await img.getAttribute('src'), new RegExp('/visuals/'+file+'\\.webp$'))
      await img.scrollIntoViewIfNeeded()
      const dims=await img.evaluate(async el=>{await el.decode();return [el.naturalWidth,el.naturalHeight,el.getBoundingClientRect().width,el.getBoundingClientRect().height]})
      assert.ok(dims.every(n=>n>0),'undecoded or invisible art '+file+': '+dims)
    }
    async function measure(){
      return p.evaluate(()=>{
        const w=document.documentElement.clientWidth, doc=document.documentElement.scrollWidth
        const bad= doc>w+1 ? [...document.querySelectorAll('main *')].filter(e=>{const b=e.getBoundingClientRect();return b.width && (b.right>w+1||b.left< -1) && getComputedStyle(e).position!=='absolute'}).slice(0,6).map(e=>e.tagName+'.'+String(e.className).slice(0,80)) : []
        return {extra:doc-w,bad}
      })
    }
    async function ax(name) {
      if(!axe) return
      // Store actionable locator, impact and affected rule, not just a count.
      const result=await new axe({page:p}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
      scans++;scanRecords.push({width,path:current,context:name,rules:result.violations.map(v=>({id:v.id,impact:v.impact,targets:v.nodes.map(n=>n.target)}))});
      for(const v of result.violations) record(label()+' '+name,'axe '+v.id+' ['+v.impact+'] '+JSON.stringify(v.nodes.slice(0,4).map(n=>n.target)))
    }
    if(!args.includes('--layout-only')) await test(width+' interruption, recovery and planning',async()=>{
      await goto('/')
      const study=p.locator('#premium-interruption [data-scene]'), next=study.locator('.ticket-next')
      await verifyArt(p.locator('.premium-art img'),'prism-fold')
      await verifyArt(p.locator('#how .premium-capture img'),'product-today')
      await verifyArt(study.locator('img'),'focus-lens')
      const expected='Replace the chart on slide 4'
      const check=async scene=>{assert.equal(await study.getAttribute('data-scene'),String(scene));assert.equal((await next.innerText()).trim(),expected)}
      await check(0)
      await p.getByRole('button',{name:'Simulate a call',exact:true}).click()
      await check(1);assert.match(await p.locator('.ticket-stamp').innerText(),/Held for later/i)
      await p.getByRole('button',{name:'Return to your task',exact:true}).click()
      await check(2);assert.match(await p.locator('.ticket-stamp').innerText(),/Right where you left it/i)
      await p.getByRole('button',{name:'Replay example',exact:true}).click()
      await check(0);assert.match(await p.locator('.ticket-stamp').innerText(),/Your next step/i)
      const tabs=p.getByRole('group',{name:'View the example task'})
      for(const [i,name,heading] of [[0,'Choose','One task, not the entire list.'],[1,'Break down','Make the next move obvious.'],[2,'Schedule','Give it room in your day.']]) {
        const button=tabs.locator('button').nth(i)
        assert.equal((await button.innerText()).trim(),name)
        const snapshot=await button.ariaSnapshot()
        assert.ok(snapshot.includes(name),'Planning control has no accessible name: '+snapshot)
        await button.click()
        assert.equal(await button.getAttribute('aria-pressed'),'true')
        assert.equal(await p.locator('#how').getAttribute('data-stop'),String(i))
        assert.equal((await p.locator('.return-step-copy h3').innerText()).trim(),heading)
      }
      assert.match((await p.locator('.return-schedule .reserved').innerText()).replace(/\s+/g,' '),/Send Mira the revised deck/)
      if (width<500) assert.ok(await p.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches))
    })
    if(args.includes('--hero-only')) {await ctx.close();continue}
    for(const path of selectedRoutes) {
      await test(width+' '+path+' layout',async ()=>{
        await goto(path);await tick()
        assert.equal(await p.locator('h1').count(),1,'expected a single H1')
        assert.ok((await p.title()).trim().length,'missing title')
        const m=await measure();assert.ok(m.extra<=1,'overflow '+JSON.stringify(m))
        // scrollWidth misses clipped text behind overflow:hidden/clip; inspect the actual text ranges.
        const edge=await p.locator('h1').evaluate(h=>{
          const walk=document.createTreeWalker(h,NodeFilter.SHOW_TEXT)
          const bad=[]
          for(let n; (n=walk.nextNode());) {
            if(!n.textContent.trim()) continue
            const r=document.createRange();r.selectNodeContents(n)
            for(const rect of r.getClientRects()) if(rect.left< -1 || rect.right>document.documentElement.clientWidth+1)
              bad.push({text:n.textContent.trim(),left:Math.round(rect.left),right:Math.round(rect.right),screen:document.documentElement.clientWidth})
          }
          return bad
        })
        assert.ok(!edge.length,'H1 text outside viewport: '+JSON.stringify(edge))
        assert.ok(await p.getByRole('link',{name:'Dayfern home'}).first().isVisible(),'brand link must be visible')
        if (width<500) assert.equal(await p.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),true)
        if(shots && ['/','/pricing','/features','/help'].includes(path)){await p.screenshot({path:join(shots,(path==='/'?'home':path.slice(1))+'-'+width+'.png'),animations:'disabled'})}
        if((width===1440 && ['/','/pricing','/features','/features/focus','/guides/return-after-a-call'].includes(path)) || (width===390 && ['/','/pricing','/method','/help'].includes(path))) await ax('page')
      })
    }
    if(args.includes('--layout-only')){await ctx.close();continue}
    await test(width+' navigation, focus and dialog',async()=>{
      await goto('/');const header=p.locator('header').first()
      const menu=header.getByRole('button',{name:/open navigation|open menu/i})
      if(await menu.isVisible()){await menu.focus();await p.keyboard.press('Enter');assert.equal(await p.locator('#menu').getAttribute('aria-expanded'),'true')}
      const trigger=header.getByRole('button',{name:/features/i}).first()
      await trigger.focus();await p.keyboard.press('Enter')
      const focusLink=header.getByRole('link',{name:/Focus/}).first();await focusLink.waitFor()
      await p.keyboard.press('Escape')
      assert.equal(await trigger.getAttribute('aria-expanded'),'false')
      assert.ok(await trigger.evaluate(e=>e===document.activeElement),'Esc did not restore features trigger focus')
      if(width<500 && await p.locator('#menu').getAttribute('aria-expanded')==='true') {await p.keyboard.press('Escape');assert.equal(await p.locator('#menu').getAttribute('aria-expanded'),'false')}
      const join=header.getByRole('button',{name:/join early access/i}); await join.focus();await p.keyboard.press('Enter')
      await p.getByRole('dialog',{name:/join early access/i}).waitFor()
      const email=p.locator('#email');
      assert.ok(await email.evaluate(e=>e===document.activeElement),'Dialog did not place focus in email')
      for(let i=0;i<10;i++){
        await p.keyboard.press(i<5?'Shift+Tab':'Tab')
        // Chromium can move Tab focus to the browser chrome; it must never land in the background document.
        assert.ok(await p.evaluate(()=>document.activeElement===document.body || !!document.activeElement?.closest('dialog[open]')),'Tab escaped into the background')
      }
      await email.fill('dayfern-offline-qa@example.test')
      const submit=p.locator('dialog button[type=submit]');await submit.click()
      assert.match(await p.locator('dialog [role=alert]').innerText(),/Choose Mac, Windows or both/i)
      const mac=p.locator('dialog input[name=mac]');await mac.check();assert.ok(await mac.isChecked())
      if(width===1440) await ax('join dialog')
      mocked=[];allowMock=true
      try {await submit.click();await p.getByRole('button',{name:'Done',exact:true}).waitFor();assert.equal(mocked.length,1);assert.equal(mocked[0].mac,true);assert.match(await p.locator('dialog [role=status]').innerText(),/on this computer/i)}
      finally {allowMock=false}
      await p.keyboard.press('Escape');await p.locator('dialog[open]').waitFor({state:'detached'})
      assert.ok(await join.evaluate(e=>document.activeElement===e),'Join trigger did not regain focus')
      await p.locator('footer').getByRole('button',{name:/privacy/}).click()
      await p.getByRole('dialog',{name:/privacy/i}).waitFor();await p.keyboard.press('Escape')
    })
    await test(width+' primary tour and keyboard product tabs',async()=>{
      await goto('/');const tour=p.getByRole('button',{name:/take a tour|take the tour|desktop tour|tour the app/i}).first()
      await tour.click();const dlg=p.getByRole('dialog');await dlg.waitFor()
      const next=dlg.getByRole('button',{name:'Next',exact:true});await next.click()
      assert.match(await dlg.innerText(),/2 of 5/);await p.keyboard.press('Escape');assert.ok(await tour.evaluate(e=>document.activeElement===e),'Tour did not return focus')
      const tabs=p.locator('#product [role=tab]');assert.equal(await tabs.count(),6)
      const preview=p.getByRole('tabpanel')
      await tabs.first().click()
      for(const [i,slug] of featureNames.entries()){
        if(i) await p.keyboard.press('ArrowRight')
        assert.equal(await tabs.nth(i).getAttribute('aria-selected'),'true')
        assert.ok(await tabs.nth(i).evaluate(e=>e===document.activeElement),'Keyboard focus did not follow selection: '+slug)
        assert.equal(await preview.getByRole('link').getAttribute('href'),'/features/'+slug)
        if(['today','focus','memory'].includes(slug)) await verifyArt(preview.locator('.opx-capture-open img'),'product-'+slug)
      }
      const draft=preview.getByRole('button',{name:'Show example draft'});await draft.click()
      assert.match(await preview.locator('.opx-draft-result').innerText(),/Tomorrow at 2 pm/)
      await p.getByRole('button',{name:'Hide example draft'}).click()
      await tabs.last().focus();await p.keyboard.press('Home')
      const crop=preview.getByRole('button',{name:'Show detail crop'});await crop.click()
      assert.equal(await preview.getByRole('button',{name:'Return to overview'}).getAttribute('aria-pressed'),'true')
      const enlarge=preview.getByRole('button',{name:'Enlarge full Today capture'})
      await enlarge.focus();await p.keyboard.press('Enter');await p.locator('dialog[open] img').waitFor()
      await p.keyboard.press('Escape');assert.ok(await enlarge.evaluate(e=>e===document.activeElement))
      if(width<500) assert.ok(await p.evaluate(()=>![...document.querySelectorAll('audio,video')].some(m=>!m.paused && !m.muted)),'unexpected media playback')
    })
    await test(width+' focus console, finish and restart, alternate starting point',async()=>{
      await goto('/')
      const consoleView=p.locator('#focus-example'),timer=consoleView.getByRole('timer')
      assert.equal(await timer.innerText(),'18:43')
      await consoleView.getByRole('button',{name:'Resume focus'}).click()
      await p.waitForFunction(()=>document.querySelector('#focus-example [role=timer]')?.textContent!=='18:43')
      await consoleView.getByRole('button',{name:'Pause',exact:true}).click()
      const paused=await timer.innerText();await p.waitForTimeout(1150);assert.equal(await timer.innerText(),paused)
      const step=consoleView.getByRole('button',{name:'Up next Replace the chart on slide 4. Complete step'})
      await step.focus();await p.keyboard.press('Enter')
      const finish=consoleView.getByRole('button',{name:'Up next Send Mira the link. Complete step'})
      await tick();assert.ok(await finish.evaluate(e=>e===document.activeElement))
      await p.keyboard.press('Enter');await tick()
      assert.match(await consoleView.getByRole('status').innerText(),/All steps completed/i)
      const reset=consoleView.getByRole('button',{name:'Replay example'})
      assert.ok(await reset.evaluate(e=>e===document.activeElement))
      await reset.click();assert.equal(await timer.innerText(),'18:43');assert.ok(await step.isVisible())
      const support=p.locator('section[aria-labelledby="support-heading"]')
      await support.getByRole('button',{name:'Low energy'}).click();assert.ok(await support.getByRole('heading',{name:'Set up first'}).isVisible())
      await support.getByRole('button',{name:/Try another/}).click();assert.ok(await support.getByRole('heading',{name:'Easier entry point'}).isVisible())
      await support.getByRole('button',{name:/3 minutes in Focus/}).click();assert.ok(await consoleView.getByRole('button',{name:'Pause',exact:true}).isVisible())
      assert.match(await timer.innerText(),/^(03:00|02:59)$/)
    })
    await test(width+' pricing toggle and disclosure',async()=>{
      await goto('/pricing');const period=p.getByRole('group',{name:'Billing period'})
      await period.getByRole('button',{name:'Yearly'}).click();assert.match(await p.locator('.price').innerText(),/349\.90/);assert.match(await p.locator('.rate').innerText(),/69\.98/)
      await period.getByRole('button',{name:'Monthly'}).click();assert.match(await p.locator('.price').innerText(),/34\.99/)
      await p.locator('details').first().locator('summary').click();assert.ok(await p.locator('details[open]').first().isVisible())
    })
    {
      await test(width+' menu route navigation and capture zoom',async()=>{
        await goto('/features')
        const header=p.locator('header').first(), menu=header.getByRole('button',{name:/open navigation|open menu/i})
        if(await menu.isVisible()) await menu.click()
        await header.getByRole('button',{name:/features/i}).first().click()
        await header.getByRole('link',{name:/Focus/}).first().click()
        await p.waitForURL(base+'/features/focus')
        const zoom=p.locator('.inspect-zoom')
        await zoom.click();await p.locator('dialog[open] img').waitFor();await p.keyboard.press('Escape')
        await p.locator('dialog[open]').waitFor({state:'detached'})
      })
      await test(width+' today schedule and routine lengths',async()=>{
        await goto('/features/today');await p.getByRole('button',{name:'45 min',exact:true}).click()
        assert.match(await p.locator('.sample-note').innerText(),/10:30 to 11:15/)
        await goto('/features/routines');await p.getByRole('button',{name:'Short version',exact:true}).click()
        assert.match(await p.locator('.length-result').innerText(),/3 minutes/)
      })
      await test(width+' memory search and assistant sample draft',async()=>{
        await goto('/features/memory');await p.getByRole('textbox',{name:'Search sample notes'}).fill('lake')
        assert.equal(await p.locator('div.sample-memory').count(),1)
        await goto('/features/assistant');await p.getByRole('button',{name:'Preview draft',exact:true}).click()
        await p.locator('.sample-proposal').waitFor();await p.getByRole('button',{name:'Dismiss',exact:true}).click()
        assert.equal(await p.locator('.sample-proposal').count(),0)
      })
      await test(width+' method and time-bound example',async()=>{await goto('/method');await p.getByRole('button',{name:'5 min',exact:true}).click();assert.match(await p.locator('.decision').innerText(),/reply/i);await p.getByRole('button',{name:'Overwhelmed',exact:true}).click();assert.match(await p.locator('.decision').innerText(),/open the deck/i)})
      await test(width+' tasks example completion and reset',async()=>{await goto('/features/tasks');const c=p.locator('.checklist input');assert.equal(await c.count(),4);for(const el of await c.all())await el.check();assert.match(await p.locator('.sample-bottom').innerText(),/all four/i);await p.getByRole('button',{name:'Reset',exact:true}).click();assert.equal(await p.locator('.checklist input:checked').count(),0)})
      await test(width+' focus timer starts and pauses',async()=>{await goto('/features/focus');await p.getByRole('button',{name:'Start focus',exact:true}).click();await p.waitForFunction(()=>document.querySelector('[role=timer]')?.textContent?.startsWith('01:'));await p.getByRole('button',{name:'Pause',exact:true}).click();assert.match(await p.locator('.mini-clock').innerText(),/paused/i)})
      await test(width+' guide print worksheet',async()=>{await goto('/guides/return-after-a-call');const t=p.locator('textarea');await t.fill('Resume from the saved next action.');await p.emulateMedia({media:'print'});assert.equal(await p.locator('.print-note').innerText(),'Resume from the saved next action.');assert.equal(await p.locator('header').isVisible(),false);await p.emulateMedia({media:'screen'})})
      await test(width+' help search and reset',async()=>{await goto('/help');const input=p.getByLabel('Search help',{exact:true});await input.fill('offline');assert.equal(await p.locator('details').count(),1);await p.locator('summary').click();assert.match(await p.locator('details[open]').innerText(),/offline/i);await input.fill('nonexistenttopiczz');await p.locator('.empty-results button').click();assert.ok(await p.locator('details').count()>1)})
    }
    await ctx.close()
  }
} finally {await browser.close()}
const summary={checkedAt:new Date().toISOString(),origin:base,routes:selectedRoutes.length,widths:sizes.map(([w])=>w),passed,scans,syntheticSignups,issues:[...new Set(issues)]}
writeFileSync(join(out,'qa-'+sizes.map(([w])=>w).join('-')+'.json'),JSON.stringify({...summary,scanRecords},null,2)+'\n')
console.log(JSON.stringify(summary,null,2))
if(issues.length) process.exitCode=1
