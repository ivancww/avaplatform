const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');require('../homepage-preferences.js');require('../homepage-cloud.js');const apps=require('./fixtures/workspace-baseline.json').apps;
const source={version:'one',items:apps.map((app,index)=>({id:app.id,moduleKey:app.id,title:app.displayNameZh,defaultVisible:index<2,areaId:'area-1',order:index}))};
const values=new Map(),context={window:{addEventListener(){}},AVAHomepage,AVAHomepageCloud,officialHomepageDefault:source,BUNDLED_HOMEPAGE_DEFAULT:source,STORAGE:{homepageOrder:'ava:platform:homepage-order'},localStorage:{getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)},registryState:{modules:apps},MODULE_REGISTRY:apps,homepagePreference:AVAHomepage.normalizePreference({favoriteIds:['5pay','medical'],officialOverrides:{'5pay':{title:'私人名稱'}},folders:[{id:'folder-old',name:'舊資料夾',areaId:'area-1',moduleIds:['5pay']}],personalCards:[{id:'draft',title:'草稿',areaId:'area-1'}]}),getModule:id=>apps.find(a=>a.id===id),supportsAppSurface:(a,s)=>a.capabilities[s]&&a.enabled,renderModules(){}};
context.homepageState=()=>AVAHomepage.merge(context.officialHomepageDefault,context.homepagePreference);context.saveHomepagePreference=()=>context.homepagePreference=AVAHomepage.save(context.localStorage,context.homepagePreference);
vm.createContext(context);vm.runInContext(fs.readFileSync('workspace.js','utf8'),context);
const original=JSON.stringify(source),before=context.homepageState().cards.length;
context.setFavorite('medicalreserve',true);context.setFavorite('medicalreserve',true);assert.equal(context.favoriteIds().filter(id=>id==='medicalreserve').length,1);assert.equal(context.homepageState().cards.length,before);assert.equal(JSON.stringify(source),original,'Favorites never mutate official source');
context.moveFavorite('medicalreserve',-1);assert.deepEqual(Array.from(context.favoriteIds()),['5pay','medicalreserve','medical']);context.setFavorite('5pay',false);assert.equal(context.homepageState().cards.some(card=>card.id==='5pay'),true);assert.equal(context.homepagePreference.officialOverrides['5pay'].title,'私人名稱');assert.equal(context.homepagePreference.folders[0].name,'舊資料夾');assert.equal(context.homepagePreference.personalCards[0].title,'草稿');
assert.deepEqual(AVAHomepage.load(context.localStorage).favoriteIds,['medicalreserve','medical']);
context.homepagePreference.favoriteIds.push('temporarily-unavailable');context.setFavorite('5pay',true);context.moveFavorite('5pay',-1);assert.ok(context.homepagePreference.favoriteIds.includes('temporarily-unavailable'),'Customizing available shortcuts retains disabled/temporarily unavailable shortcut identities');assert.equal(context.favoriteIds().includes('temporarily-unavailable'),false);
context.officialHomepageDefault={...source,items:source.items.map(card=>({...card,title:'官方更新名稱'}))};assert.equal(context.workspaceAppLabel('5pay'),'私人名稱');assert.equal(context.workspaceAppLabel('medical'),'官方更新名稱','Untouched labels follow official rename across card/flow/favorite resolver');
for(const [width,count] of [[320,2],[650,2],[651,3],[768,3],[1000,3],[1001,4],[1440,4]])assert.equal(context.carouselCount(width),count);
context.localStorage.setItem(context.STORAGE.homepageOrder,JSON.stringify(['resources','tools','flow']));assert.deepEqual(Array.from(context.workspaceCategoryOrder()),['area-3','area-1','area-2'],'Existing category/section ordering maps without a competing key');
console.log('PASS: favorite add/remove/reorder/uniqueness, source preservation, legacy local data, dynamic official/user labels, 4/3/2 responsive model and legacy section order');

// Saving an untouched existing override must preserve its intent even when the
// current official title happens to equal it. An untouched non-override stays absent.
const html=fs.readFileSync('index.html','utf8'),formSource=html.slice(html.indexOf('document.getElementById("officialCardForm").addEventListener'),html.indexOf('document.getElementById("areaPreviewButton")'));
const form={AVAHomepage,homepagePreference:AVAHomepage.normalizePreference({officialOverrides:{'5pay':{title:'Same'}}}),officialHomepageDefault:{items:[{id:'5pay',title:'Same',subtitle:'',emoji:''}]},officialCardId:{value:'5pay'},officialCardTitle:{value:'Same'},officialCardSubtitle:{value:''},officialCardEmoji:{value:''},officialCardArea:{value:'area-1'},saveHomepagePreference(){},renderModules(){},closeOverlay(){},showToast(){}};
form.document={getElementById:()=>({addEventListener:(_event,handler)=>form.submit=handler})};vm.runInNewContext(formSource,form);form.submit({preventDefault(){}});assert.equal(form.homepagePreference.officialOverrides['5pay'].title,'Same','Existing explicit override is not inferred away');form.homepagePreference=AVAHomepage.normalizePreference({});form.submit({preventDefault(){}});assert.equal(Object.hasOwn(form.homepagePreference.officialOverrides['5pay'],'title'),false,'Untouched official label is not frozen as a new override');

context.homepagePreference=AVAHomepage.normalizePreference({officialOverrides:{medical:{visible:false}}});assert.deepEqual(Array.from(context.favoriteIds()),[],'No implicit Favorites from homepage defaults or visible source Apps');context.setFavorite('medical',true);assert.deepEqual(Array.from(context.favoriteIds()),['medical'],'Personal homepage hiding does not block an explicit favorite');assert.equal(context.homepagePreference.officialOverrides.medical.visible,false);

// Legacy private folders do not redefine the Sheet folder, and reset only
// clears placement fields while retaining names, favorites, order and records.
context.registeredModulesForSurface=()=>apps;
context.officialHomepageDefault={...source,categories:[{id:'area-1',title:'儲蓄 App',enabled:true},{id:'area-4',title:'保障 App',enabled:true},{id:'area-3',title:'高端市場',enabled:false}],items:source.items.map(card=>({...card,areaId:card.id==='medical'?'area-4':'area-1'}))};
context.homepagePreference=AVAHomepage.normalizePreference({favoriteIds:['medical'],areaOverrides:{'area-1':'私人分類'},officialOverrides:{medical:{title:'私人醫療',areaId:'area-3',folderId:'old',order:12}},folders:[{id:'old',name:'舊資料夾',areaId:'area-1',moduleIds:['medical']}],personalCards:[{id:'draft',title:'草稿'}]});
assert.equal(context.folderModules('area-4').some(app=>app.id==='medical'),true,'Disabled stale override and legacy folder cannot obscure official placement');
context.homepagePreference.officialOverrides.medical.areaId='area-1';assert.equal(context.folderModules('area-1').some(app=>app.id==='medical'),true,'Enabled explicit placement wins');
context.showToast=()=>{};context.resetWorkspacePlacement();assert.equal(context.folderModules('area-4').some(app=>app.id==='medical'),true);assert.equal(context.homepagePreference.officialOverrides.medical.title,'私人醫療');assert.equal(context.homepagePreference.officialOverrides.medical.order,12);assert.equal(context.homepagePreference.areaOverrides['area-1'],'私人分類');assert.deepEqual(context.homepagePreference.favoriteIds,['medical']);assert.equal(context.homepagePreference.folders[0].name,'舊資料夾');assert.equal(context.homepagePreference.personalCards[0].title,'草稿');

// MPF defaults to the existing fund folder even before the cloud has a card.
const mpf={id:'mpf',order:115};context.registeredModulesForSurface=()=>[...apps,mpf];
context.officialHomepageDefault={...context.officialHomepageDefault,categories:[...context.officialHomepageDefault.categories,{id:'area-5',title:'基金 App',enabled:true}]};
assert.equal(context.folderModules('area-5').filter(app=>app.id==='mpf').length,1);
context.homepagePreference.officialOverrides.mpf={areaId:'area-1'};
assert.equal(context.folderModules('area-1').filter(app=>app.id==='mpf').length,1,'Explicit user placement takes precedence');
assert.equal(context.folderModules('area-5').some(app=>app.id==='mpf'),false,'Do not duplicate the App across folders');

// The new protection App uses the same user placement override as existing Apps.
const underwriting={id:'underwriting',order:95};context.registeredModulesForSurface=()=>[...apps,mpf,underwriting];
assert.equal(context.folderModules('area-4').filter(app=>app.id==='underwriting').length,1);
context.homepagePreference.officialOverrides.underwriting={areaId:'area-1'};
assert.equal(context.folderModules('area-1').filter(app=>app.id==='underwriting').length,1);
assert.equal(context.folderModules('area-4').some(app=>app.id==='underwriting'),false);
