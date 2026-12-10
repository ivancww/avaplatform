const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8'),ctx={};
vm.runInNewContext(html.slice(html.indexOf('const MODULE_REGISTRY='),html.indexOf('const ICONS='))+';globalThis.apps=MODULE_REGISTRY;globalThis.surface=registeredModulesForSurface;',ctx);
const items=ctx.apps.filter(app=>app.id==='underwriting');assert.equal(items.length,1);
const app=items[0],root='https://ivancww.github.io/underwriting/';assert.equal(app.repository,'ivancww/underwriting');assert.equal(app.entry,root);
for(const mode of ['frontend','user','admin']){assert.equal(app.entryModes[mode],root+'?avaEntry='+mode);assert.equal(app.capabilities[mode],true);assert.equal(ctx.surface(mode).filter(x=>x.id===app.id).length,1)}
assert.match(fs.readFileSync('ava-admin-auth.js','utf8'),/BROWSER_CONTEXT_APP_IDS = new Set\(\[[^\]]*"underwriting"/);
require('../app-update-dots.js');
(async()=>{let path='';const result=await AVAAppUpdateDots.scan([app],{href:'https://ivancww.github.io/avaplatform/',storage:{getItem:k=>k==='ava:underwriting:observed-release'?'0.9.0':null},fetcher:async url=>{path=url;return {ok:true,json:async()=>({appId:'underwriting',version:'1.0.0',releaseId:'underwriting@1.0.0',published:true,publishedAt:'2026-12-09',changes:['example']})}}});assert.equal(path,root+'app-release.json');assert.equal(result.underwriting.version,'1.0.0');})().catch(e=>{console.error(e);process.exitCode=1});
