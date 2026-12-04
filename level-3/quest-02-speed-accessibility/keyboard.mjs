import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
const [base,out]=process.argv.slice(2);
const {accounts}=JSON.parse(await fs.readFile(process.env.HUB_ACCESS_FILE));
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const checks=[];
try {
 const p=await browser.newPage();await p.setViewport({width:1440,height:1000});
 const dashboardRequests=[];p.on('request',r=>{if(r.url().endsWith('/api/dashboard'))dashboardRequests.push(r.url());});
 const response=await p.goto(base,{waitUntil:'networkidle0'});
 const html=await response.text();assert.ok(html.includes('Welcome back.'));assert.equal(dashboardRequests.length,0);
 checks.push('Anonymous login is server rendered and makes no dashboard request.');
 await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.activeElement.textContent),'Skip to sign in');
 await p.keyboard.press('Enter');assert.equal(await p.evaluate(()=>document.activeElement.id),'sign-in');
 checks.push('First keyboard stop skips directly to sign-in heading.');
 const a=accounts.find(a=>a.role==='admin');await p.type('[name=email]',a.email);await p.type('[name=password]',a.password);await p.click('button.primary');await p.waitForSelector('.dashboard');
 assert.equal(await p.evaluate(()=>document.activeElement.id),'main-content');
 await p.reload({waitUntil:'networkidle0'});await p.waitForSelector('.dashboard');checks.push('Valid session survives reload; dashboard still requires authentication.');
 await p.evaluate(()=>[...document.querySelectorAll('nav button')].find(b=>b.textContent.includes('Interns')).click());
 await p.waitForFunction(()=>document.querySelector('nav button[aria-current=page]')?.textContent.includes('Interns'));
 assert.equal(await p.evaluate(()=>document.activeElement.id),'main-content');checks.push('Navigation announces current section and moves focus to main content.');
 await p.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Add intern')).focus());await p.keyboard.press('Enter');await p.waitForSelector('[role=dialog]');
 assert.equal(await p.evaluate(()=>document.activeElement.getAttribute('aria-label')),'Close dialog');
 await p.keyboard.down('Shift');await p.keyboard.press('Tab');await p.keyboard.up('Shift');assert.equal(await p.evaluate(()=>document.activeElement.textContent.trim()),'Create intern account');
 await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.activeElement.getAttribute('aria-label')),'Close dialog');
 await p.keyboard.press('Escape');assert.ok((await p.evaluate(()=>document.activeElement.textContent)).includes('Add intern'));
 checks.push('Dialog traps Tab/Shift+Tab, Escape closes it, and focus returns to its trigger. No account created.');
 await p.setViewport({width:320,height:800});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.setViewport({width:390,height:844});await p.screenshot({path:out+'/after-admin-mobile.png',fullPage:true});
 checks.push('Dashboard fits 320px and 390px phone viewports.');
 await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);assert.equal(await p.$eval('button',e=>getComputedStyle(e).transitionDuration),'0s');checks.push('Reduced-motion preference disables transitions.');
 const ctx=await browser.createBrowserContext();await ctx.setCookie({name:'__Secure-better-auth.session_token',value:'invalid-audit-cookie',domain:new URL(base).hostname,path:'/',secure:true});
 const invalid=await ctx.newPage();await invalid.goto(base,{waitUntil:'networkidle0'});await invalid.waitForSelector('[name=email]');assert.equal(await invalid.$('.dashboard'),null);await ctx.close();
 checks.push('Forged cookie cannot reveal dashboard data and falls back to sign-in.');
 await fs.writeFile(out+'/keyboard-checks.json',JSON.stringify({url:base,date:new Date().toISOString(),checks},null,2));console.log(checks);
}finally{await browser.close();}


