// Requiere SAMARA_TEST_JSZIP_PATH con JSZip 3.10.1; verifica SRI antes de usarlo.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const crypto=require('node:crypto'),zipLibrary=process.env.SAMARA_TEST_JSZIP_PATH||'/tmp/samara-jszip-3.10.1.js';
assert.equal(crypto.createHash('sha384').update(fs.readFileSync(zipLibrary)).digest('base64'),'+mbV2IY1Zk/X1p/nWllGySJSUN8uMs+gUAN10Or95UBH0fpj6GfKgPmgC5EXieXG');
const Zip=require(zipLibrary);
const root=path.join(__dirname,'../SAMARA/ACTUALIZAR');
function include(name){const file=path.join(root,name+'.html');return fs.existsSync(file)?fs.readFileSync(file,'utf8'):'<script>window.seedData={positions:[],matrixPositions:[],courses:[]};window.sirceAreaThemes=[];</script>';}
const html=include('Index').replace(/<\?!= include\('([^']+)'\); \?>/g,(_,name)=>include(name)).replace(/<\?= initialView \?>/g,'dashboard').replace(/<script\b[^>]*\bsrc=[^>]*>[\s\S]*?<\/script>/gi,'');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});const page=await browser.newPage({viewport:{width:1440,height:1000}});const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.addInitScript(()=>{
  let db=JSON.parse(localStorage.getItem('test-db')||'null');if(!db){const state={'samara.demoEmployees.v1':true,'samara.attendanceMigration.v1':true,'samara.employees.v2':[],'samara.positions.v2':[],'samara.matrixPositions.v2':[],'samara.courses.v2':[{code:'INT',name:'CURSO INTERNO ÁREA',duration:'2',instructorClass:'Interno'},{code:'EXT',name:'CURSO EXTERNO',duration:'2',instructorClass:'Externo'}],'samara.instructors.v1':[{id:'i',type:'Interno',employeeName:'ANA EJEMPLO'},{id:'e',type:'Externo',externalName:'PROVEEDOR',rfc:'XAXX010101000'}]};state['samara.attendance.v1']=[{id:'lst-hidden-a',cursoCodigo:'INT',cursoNombre:'CURSO INTERNO ÁREA',fecha:'2026-01-09',encabezado:{instructor:'ANA EJEMPLO',duracion:'2'},asistentes:[]},{id:'lst-hidden-b',cursoCodigo:'EXT',cursoNombre:'CURSO EXTERNO',fecha:'2026-01-10',encabezado:{instructor:'PROVEEDOR',duracion:'2'},asistentes:[]}];db={state,revision:1};}
  window.__testDb=db;function runner(success,failure){return new Proxy({},{get:(_,method)=>method==='withSuccessHandler'?cb=>runner(cb,failure):method==='withFailureHandler'?cb=>runner(success,cb):(...args)=>setTimeout(()=>{try{let result;if(method==='api_loadAppState')result=structuredClone(db);else if(method==='api_saveAppState'){if(args[1]!==db.revision)result={conflict:true};else{Object.assign(db.state,structuredClone(args[0]));db.revision++;localStorage.setItem('test-db',JSON.stringify(db));result={revision:db.revision};}}else if(method==='api_listadosHistoricos')result=[];else throw Error(method);success(result);}catch(error){failure(error);}},0)});}window.google={script:{run:runner(()=>{},()=>{})}};
 });
 await page.route('https://samara.test/',route=>route.fulfill({contentType:'text/html',body:html}));await page.route('**/*',route=>route.request().url()==='https://samara.test/'?route.fallback():route.abort());await page.goto('https://samara.test/');await page.locator('#cloud-loading').waitFor({state:'detached'});await page.locator('[data-view="attendance"]').click();
 page.setDefaultTimeout(6500);
 await page.evaluate(()=>{
   const db=window.__testDb,s=db.state;
   const person={no:'5011',names:'LUIS',paternal:'GARCÍA',curp:'A'.repeat(18),department:'PRODUCCIÓN',position:'OPERADOR',company:'SAMARA',studies:'3',proofDocType:'2',institutionType:'1',plant:'Planta 1'};
   s['samara.employees.v2']=[person,{...person,no:'5012',names:'ANA',paternal:'LÓPEZ',curp:'B'.repeat(18),institutionType:''}];
   s['samara.positions.v2']=[{job:'OPERADOR',department:'PRODUCCIÓN',sirceCode:'933'}];
   const courses=['Inducción Recursos Humanos','Lectura de planos','Inducción de Seguridad e Higiene','NOM-035-STPS-2018 · Riesgo psicosocial','Reinducción de Recursos Humanos'];
   s['samara.courses.v2']=courses.map((name,i)=>({code:'RH0'+i,name,duration:'2',instructorClass:'Interno',sirce:'Sí'}));
   s['samara.attendance.v1']=courses.map((cursoNombre,i)=>{
     const fecha=['2026-12-23','2026-12-22','2026-12-22','2026-12-22','2026-12-21'][i];
     return {id:'sample-'+i,cursoCodigo:'RH0'+i,cursoNombre,fecha,estado:'Validada',
       encabezado:{instructor:'ELENA SOTO',duracion:'2',clasificacion:'Interno',lugar:'Planta 1'},
       sirceDatos:{claveCurso:['','48216','48217','','48215'][i],inicio:fecha,fin:fecha,estado:'2',municipio:'2',area:'96',modalidad:'1',objetivo:'1',agente:'1'},
       asistentes:[{numero:i===2?'5012':'5011',estado:'ok',firmo:true}],
       ...(i===4?{sirceSubida:{fecha:'2026-12-22T18:00:00Z',usuario:'Prueba RH'}}:{})};
   });
   localStorage.setItem('test-db',JSON.stringify(db));
 });
 const click=selector=>page.locator(selector).click();
 const load=async()=>{
   await page.reload();await page.locator('#cloud-loading').waitFor({state:'detached'});
   await page.addScriptTag({content:fs.readFileSync(zipLibrary,'utf8')});
   await click('[data-view="attendance"]');
   await page.evaluate(()=>{window.SamaraAccess.user={...window.SamaraAccess.user,name:'Prueba RH'};});
 };
 const launch=()=>click('[data-sirce-export-zip]');
 const closed=()=>page.locator('.ssr-dialog').waitFor({state:'detached'});
 const selected=()=>page.locator('[data-ss-select]:checked').count();
 const state=()=>page.evaluate(()=>window.__testDb.state['samara.attendance.v1']);
 const screen=async name=>{if(process.env.SCREENSHOTS)await page.locator('.ssr-dialog').screenshot({path:'/tmp/sirce-'+name+'.png'});};
 await load();await launch();
 assert.equal(await selected(),3);
 assert.deepEqual(await page.locator('.ssr-tabs button span').allTextContents(),['5','2','1','4','1']);
 assert.equal(await page.locator('[data-sr="mark"][data-i="2"]').count(),0);
 await screen('revision');
 for(const width of [1440,1024,390,320]){
   await page.setViewportSize({width,height:880});
   assert.ok(await page.locator('.ssr-dialog').evaluate(d=>d.scrollWidth<=d.clientWidth&&d.offsetWidth>=innerWidth*.94&&d.offsetHeight>=innerHeight*.94));
   assert.ok(await page.locator('#ssr-panel').evaluate(d=>d.scrollWidth<=d.clientWidth));
 }
 await page.setViewportSize({width:1400,height:1000});
 await click('[data-sr="preview"]');await screen('seleccion');
 assert.equal(await page.locator('.ssr-row').count(),3);
 const downloaded=page.waitForEvent('download');await click('[data-sr="download"]');
 const zip=await Zip.loadAsync(fs.readFileSync(await (await downloaded).path()));
 assert.equal(Object.keys(zip.files).length,3);
 assert.equal(Object.keys(zip.files).filter(n=>n.includes('sin-clave')).length,2);
 for(const name of Object.keys(zip.files)){
   const file=await Zip.loadAsync(await zip.file(name).async('uint8array'));
   const sheet=await file.file('xl/worksheets/sheet1.xml').async('string');
   assert.ok(!sheet.includes('48217')&&!sheet.includes('48215'));
   if(name.includes('sin-clave'))assert.match(sheet,/<c r="K2" t="inlineStr"><is><t xml:space="preserve"><\/t><\/is><\/c>/);
 }
 assert.ok(!(await state())[0].sirceSubida);
 await click('#sirce-zip-cancel');await click('[data-sr="back"]');
 await click('[data-ss-select="0"]');
 await click('#ssr-tab-2');await click('[data-ss-fix="person"]');
 assert.equal(await page.inputValue('#employee-form [name=no]'),'5012');
 await page.selectOption('#employee-form [name=institutionType]','2');
 await click('#employee-form [type=submit]');
 await page.waitForFunction(()=>document.querySelector('#ssr-tab-2 span').textContent==='0');
 await click('#ssr-tab-0');
 assert.equal(await page.isChecked('[data-ss-select="0"]'),false);
 assert.equal(await page.isChecked('[data-ss-select="2"]'),true);
 await click('[data-sr="mark"][data-i="1"]');await click('[data-answer="accept"]');
 await page.waitForFunction(()=>document.querySelector('#ssr-tab-4 span').textContent==='2');
 assert.equal((await state())[1].sirceSubida.usuario,'Prueba RH');
 assert.equal(await page.isChecked('[data-ss-select="1"]'),false);
 await click('[data-sr="close"]');await closed();await load();
 assert.equal(await page.locator('#att-root tr.ssr-uploaded').count(),2);
 await launch();assert.equal(await selected(),3);
 await click('#ssr-tab-4');await click('[data-sr="mark"][data-i="1"]');await click('[data-answer="accept"]');
 await page.waitForFunction(()=>document.querySelector('#ssr-tab-4 span').textContent==='1');
 assert.ok(!(await state())[1].sirceSubida);
 await click('#ssr-tab-1');await click('[data-sr="fields"][data-i="0"]');
 await page.fill('.sirce-dialog [data-sirce-field=claveCurso]','000044');
 await click('[data-sirce-action=save]');
 await page.waitForFunction(()=>document.querySelector('#ssr-tab-1 span').textContent==='1');
 assert.equal((await state())[0].sirceDatos.claveCurso,'000044');
 await click('[data-sr="close"]');await closed();
 await click('[data-sirce-open="sample-3"]');
 const single=page.waitForEvent('download');
 await click('[data-sirce-action=xlsx]');
 assert.match((await single).suggestedFilename(),/sin-clave/);
 await page.evaluate(()=>{const dialog=document.querySelector('#att-dialog');if(dialog.open)dialog.close();window.SamaraAccess.can=(_,action)=>action!=='edit';});
 await launch();
 assert.equal(await page.locator('[data-sr="mark"],[data-ss-fix]').count(),0);
 assert.ok(await page.locator('[data-sr="excel"]').count()>0);
 await click('[data-sr="fields"][data-i="0"]');
 assert.ok(await page.isDisabled('.sirce-dialog [data-sirce-field=claveCurso]'));
 assert.ok(!(await page.isVisible('.sirce-dialog [data-sirce-action=save]')));
 assert.equal(await page.locator('[data-ss-mark]').count(),0);
 assert.deepEqual(errors,[]);await browser.close();
 console.log('OK revisión SIRCE, ZIP parcial sin clave, retorno a Personal, persistencia y reversión de marca, edición de clave y Excel individual.');
})().catch(error=>{console.error(error);process.exit(1)});
