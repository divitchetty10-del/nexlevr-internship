import fs from 'node:fs/promises';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import lighthouse from 'lighthouse';
const [url, phase, out] = process.argv.slice(2);
await fs.mkdir(out,{recursive:true});
const browser=await puppeteer.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try {
 const port=Number(new URL(browser.wsEndpoint()).port);
 for (let i=1;i<=3;i++) {
  const r=await lighthouse(url,{port,output:['json','html'],logLevel:'error',onlyCategories:['performance','accessibility','best-practices','seo']});
  if(r.lhr.runtimeError) throw Error(JSON.stringify(r.lhr.runtimeError));
  await fs.writeFile(path.join(out,`${phase}-mobile-${i}.json`),r.report[0]);
  await fs.writeFile(path.join(out,`${phase}-mobile-${i}.html`),r.report[1]);
  console.log(phase,i,Object.fromEntries(Object.entries(r.lhr.categories).map(([k,v])=>[k,v.score*100])));
 }
} finally {await browser.close();}

