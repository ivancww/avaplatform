const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8'),ctx={};
vm.runInNewContext(html.slice(html.indexOf('const MODULE_REGISTRY='),html.indexOf('const ICONS='))+';globalThis.apps=MODULE_REGISTRY;globalThis.surface=registeredModulesForSurface;',ctx);
const matches=ctx.apps.filter(app=>app.id==='mpf');assert.equal(matches.length,1);
const app=matches[0],root='https://ivancww.github.io/MPF/';
assert.equal(app.repository,'ivancww/MPF');assert.equal(app.entry,root);
for(const mode of ['frontend','user','admin']){assert.equal(app.entryModes[mode],root+'?avaEntry='+mode);assert.equal(app.capabilities[mode],true);assert.equal(ctx.surface(mode).filter(item=>item.id==='mpf').length,1)}
assert.equal(app.integrationVersion,'mpf@1.0.0');
console.log('MPF canonical registry and three entry modes PASS');
require('../app-update-dots.js');
(async()=>{
 let requested='';
 const result=await AVAAppUpdateDots.scan([app],{href:'https://ivancww.github.io/avaplatform/',storage:{getItem:key=>key==='ava:mpf:observed-release'?'0.9.0':null},fetcher:async url=>{requested=url;return {ok:true,json:async()=>({appId:'mpf',version:'1.0.0',releaseId:'mpf@1.0.0',published:true,publishedAt:'2026-12-07',changes:['MPF']})}}});
 assert.equal(requested,root+'app-release.json');assert.equal(result.mpf.version,'1.0.0');
})().catch(err=>{console.error(err);process.exitCode=1});
