const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const html = fs.readFileSync('index.html','utf8');
const context = {};
vm.runInNewContext(html.slice(html.indexOf('const MODULE_REGISTRY='),html.indexOf('const ICONS='))+';globalThis.registry=MODULE_REGISTRY;',context);
const paths = {'everbliss':'/everbliss/','medical':'/medical/','5pay':'/5pay-saving-plan/','medicalreserve':'/medicalreserve/','critical-illness':'/critical-illness-/','retire':'/Retire/','mpf':'/MPF/','underwriting':'/underwriting/'};
assert.deepEqual(Array.from(context.registry.filter(module=>module.availability!=="deployment-pending"), module => module.id).sort(),[...Object.keys(paths), 'crm', 'one-time-off','recruit'].sort());
for (const module of context.registry.filter(module=>module.availability!=="deployment-pending")) {
  if (module.id === 'recruit') {
    assert.equal(module.repository,'ivancww/recruit');
    assert.equal(module.entry,'https://ivancww.github.io/recruit/');
    assert.deepEqual(JSON.parse(JSON.stringify(module.capabilities)),{frontend:true,user:true,admin:false});
    assert.deepEqual(JSON.parse(JSON.stringify(module.roleVisibility)),{frontend:true,user:true,admin:false});
    assert.equal(module.entryModes.frontend,module.entry+'?avaEntry=frontend');
    assert.equal(module.entryModes.user,module.entry+'?avaEntry=user');
    assert.equal(module.entryModes.admin,undefined);
    assert.equal(module.adminSettings,false);
    continue;
  }
  if (module.id === 'one-time-off') {
    assert.equal(module.entry,'https://ivancww.github.io/one-time-off/');
    assert.deepEqual(JSON.parse(JSON.stringify(module.capabilities)),{frontend:true,user:true,admin:false});
    assert.deepEqual(JSON.parse(JSON.stringify(module.roleVisibility)),{frontend:true,user:true,admin:false});
    assert.equal(module.entryModes.frontend,module.entry+'?avaEntry=frontend');
    assert.equal(module.entryModes.user,module.entry+'?avaEntry=user');
    assert.equal(module.entryModes.admin,undefined);
    assert.equal(module.enabled,true);assert.equal(module.visible,true);
    assert.equal(module.userSettings,true);assert.equal(module.adminSettings,false);
    assert.equal(module.allowFavorite,true);
    continue;
  }
  if (module.id === 'everbliss') {
    assert.equal(module.entry,`https://ivancww.github.io${paths[module.id]}`);
    assert.deepEqual(JSON.parse(JSON.stringify(module.capabilities)), {frontend:true,user:true,admin:true});
    assert.equal(module.entryModes.frontend, `${module.entry}?avaEntry=frontend`);
    assert.equal(module.entryModes.user, `${module.entry}?avaEntry=user`);
    assert.equal(module.entryModes.admin, `${module.entry}?avaEntry=admin`);
    assert.deepEqual(JSON.parse(JSON.stringify(module.roleVisibility)), {frontend:true,user:true,admin:true});
    assert.equal(module.userSettings, true);
    assert.equal(module.adminSettings, true);
    assert.equal(module.enabled, true);
    assert.equal(module.visible, true);
    assert.equal(module.allowFavorite, true);
    continue;
  }
  if (module.id === 'crm') {
    assert.equal(module.repository, 'ivancww/AVA-CRM');
    assert.deepEqual(JSON.parse(JSON.stringify(module.capabilities)), {frontend:true,user:true,admin:true});
    assert.deepEqual(JSON.parse(JSON.stringify(module.roleVisibility)), {frontend:true,user:true,admin:true});
    assert.equal(module.entryModes.admin, `${module.entry}?avaEntry=admin`);
    assert.equal(module.enabled, true);
    assert.equal(module.visible, true);
    assert.equal(module.userSettings, true);
    assert.equal(module.adminSettings, true);
    continue;
  }
  assert.equal(module.entry,`https://ivancww.github.io${paths[module.id]}`);
  for (const mode of ['frontend','user','admin']) {
    assert.equal(module.capabilities[mode],true);
    assert.equal(module.roleVisibility[mode],true);
    assert.equal(module.entryModes[mode],`${module.entry}?avaEntry=${mode}`);
  }
  assert.equal(module.userSettings,true);
  assert.equal(module.adminSettings,true);
  assert.equal(module.enabled,true);
  assert.equal(module.visible,true);
  assert.doesNotMatch(module.entry,/modules\/|module-gateway/);
}
assert.match(html,/function openUserModuleSettings\(moduleId\)\{openModule\(moduleId,"user"\)\}/);
assert.match(html,/function openAdminModuleSettings\(moduleId\)\{openModule\(moduleId,"admin"\)\}/);
assert.match(html,/restoreAvaReturnSurface\(returnSurface\)/);
assert.match(html,/if\(surface==="admin"&&!AVAAdminAuth\.sessionToken\(\)\)/);
assert.match(html.slice(html.indexOf("function restoreAvaReturnSurface"), html.indexOf("function downloadBackup")),/function restoreAvaReturnSurface\(surface\)[\s\S]*openModuleDirectory\(surface\)/);
assert.match(html,/history\.replaceState/);
assert.doesNotMatch(html,/function openModuleSettings\(|class="config-textarea"/);
console.log('Current registry, EverBliss Front/User/Admin capability, canonical routes, CRM Admin registration and return restoration tests passed');
