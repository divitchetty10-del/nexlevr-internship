import fs from 'node:fs/promises';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import axe from 'axe-core';
const [base,phase,out]=process.argv.slice(2);
const {accounts}=JSON.parse(await fs.readFile(process.env.HUB_ACCESS_FILE));
await fs.mkdir(out,{recursive:true});
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const results=[];
async function audit(page,name) {
 await page.evaluate(axe.source);
 const result=await page.evaluate(async()=>{
  const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','best-practice']}});
  return {violations:r.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,failureSummary:n.failureSummary}))})),incomplete:r.incomplete.map(v=>v.id),passes:r.passes.length};
 });
 results.push({name,...result}); console.log(name,JSON.stringify(result.violations));
}
try {
 const p=await browser.newPage();await p.setViewport({width:1440,height:1000});
 await p.goto(base,{waitUntil:'networkidle0'});await audit(p,'login-desktop');
 await p.setViewport({width:390,height:844});await audit(p,'login-mobile');
 for(const role of ['admin','intern']) {
  const ctx=await browser.createBrowserContext();const page=await ctx.newPage();await page.setViewport({width:1440,height:1000});
  await page.goto(base,{waitUntil:'networkidle0'});
  const a=accounts.find(a=>a.role===role);
  await page.type('input[name=email]',a.email);await page.type('input[name=password]',a.password);
  await page.click('button.primary');await page.waitForSelector('.dashboard');
  await audit(page,`${role}-dashboard`);
  if(role==='admin') {
   await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Add intern')).click());
   await page.waitForSelector('[role=dialog]');await audit(page,'admin-dialog');await page.keyboard.press('Escape');
  }
  await page.setViewport({width:390,height:844});await audit(page,`${role}-mobile`);
  results.push({name:`${role}-overflow`,...(await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth})))});
  await ctx.close();
 }
 await fs.writeFile(path.join(out,`${phase}-accessibility.json`),JSON.stringify({axeVersion:axe.version,date:new Date().toISOString(),url:base,results},null,2));
}finally{await browser.close();}


