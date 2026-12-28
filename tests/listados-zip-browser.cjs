// Requiere SAMARA_TEST_JSZIP_PATH con JSZip 3.10.1; verifica SRI antes de usarlo.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const crypto=require('node:crypto'),zipLibrary=process.env.SAMARA_TEST_JSZIP_PATH||'/tmp/samara-jszip-3.10.1.js';
assert.equal(crypto.createHash('sha384').update(fs.readFileSync(zipLibrary)).digest('base64'),'+mbV2IY1Zk/X1p/nWllGySJSUN8uMs+gUAN10Or95UBH0fpj6GfKgPmgC5EXieXG');
const Zip=require(zipLibrary);
const root=path.join(__dirname,'../SAMARA/ACTUALIZAR');
function include(name){const file=path.join(root,name+'.html');return fs.existsSync(file)?fs.readFileSync(file,'utf8'):'<script>window.seedData={positions:[],matrixPositions:[],courses:[]};window.sirceAreaThemes=[];</script>';}
const html=include('Index').replace(/<\?!= include\('([^']+)'\); \?>/g,(_,name)=>include(name)).replace(/<\?= initialView \?>/g,'dashboard').replace(/<script\b[^>]*\bsrc=[^>]*>[\s\S]*?<\/script>/gi,'');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});const page=await browser.newPage({viewport:{width:1440,height:1000}});const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.addInitScript(()=>{
  let db=JSON.parse(localStorage.getItem('test-db')||'null');if(!db){const state={'samara.demoEmployees.v1':true,'samara.attendanceMigration.v1':true,'samara.employees.v2':[],'samara.positions.v2':[],'samara.matrixPositions.v2':[],'samara.courses.v2':[{code:'INT',name:'CURSO INTERNO ÁREA',duration:'2',instructorClass:'Interno'},{code:'EXT',name:'CURSO EXTERNO',duration:'2',instructorClass:'Externo'}],'samara.instructors.v1':[{id:'i',type:'Interno',employeeName:'ANA EJEMPLO'},{id:'e',type:'Externo',externalName:'PROVEEDOR',rfc:'XAXX010101000'}]};state['samara.attendance.v1']=[{id:'lst-hidden-a',cursoCodigo:'INT',cursoNombre:'CURSO INTERNO ÁREA',fecha:'2026-01-09',encabezado:{instructor:'ANA EJEMPLO',duracion:'2'},asistentes:[]},{id:'lst-hidden-b',cursoCodigo:'EXT',cursoNombre:'CURSO EXTERNO',fecha:'2026-01-10',encabezado:{instructor:'PROVEEDOR',duracion:'2'},asistentes:[]}];db={state,revision:1};}
  window.__testDb=db;function runner(success,failure){return new Proxy({},{get:(_,method)=>method==='withSuccessHandler'?cb=>runner(cb,failure):method==='withFailureHandler'?cb=>runner(success,cb):(...args)=>setTimeout(()=>{try{let result;if(method==='api_loadAppState')result=structuredClone(db);else if(method==='api_saveAppState'){if(args[1]!==db.revision)result={conflict:true};else{Object.assign(db.state,structuredClone(args[0]));db.revision++;localStorage.setItem('test-db',JSON.stringify(db));result={revision:db.revision};}}else if(method==='api_listadosHistoricos')result=[];else throw Error(method);success(result);}catch(error){failure(error);}},0)});}window.google={script:{run:runner(()=>{},()=>{})}};
 });
 await page.route('https://samara.test/',route=>route.fulfill({contentType:'text/html',body:html}));await page.route('**/*',route=>route.request().url()==='https://samara.test/'?route.fallback():route.abort());await page.goto('https://samara.test/');await page.locator('#cloud-loading').waitFor({state:'detached'});await page.locator('[data-view="attendance"]').click();
 await page.evaluate(()=>{
 const db=window.__testDb,s=db.state;
 s['samara.employees.v2']=[{no:'123',plant:'Planta 2',curp:'EIGM750523MBCSRN00',names:'MONICA',paternal:'ESPINOZA',maternal:'GARCIA',position:'OPERADOR',studies:'6',proofDocType:'1',institutionType:'1'}];
 s['samara.positions.v2']=[{job:'OPERADOR',sirceCode:'933'}];
 s['samara.courses.v2']=[{code:'C1',name:'CURSO FILTRADO',duration:'2',instructorClass:'Interno'},{code:'C2',name:'OTRO CURSO',duration:'2',instructorClass:'Interno'}];
 s['samara.attendance.v1']=[['one','C1','CURSO FILTRADO','2026-01-09','0001'],['two','C1','CURSO FILTRADO','2026-01-10','0002'],['other','C2','OTRO CURSO','2026-01-09','0003'],['pending','C1','CURSO FILTRADO','2026-01-11','']].map(([id,cursoCodigo,cursoNombre,fecha,claveCurso])=>({id,cursoCodigo,cursoNombre,fecha,estado:'Validada',encabezado:{instructor:'ANA EJEMPLO',duracion:'2',clasificacion:'Interno',lugar:id==='two'?'Planta 2':'Planta 1'},sirceDatos:{claveCurso,inicio:fecha,fin:fecha,estado:'2',municipio:'2',area:'96',modalidad:'1',objetivo:'1',agente:'1'},asistentes:[{numero:'123',estado:'ok',firmo:true}]}));
 localStorage.setItem('test-db',JSON.stringify(db));
 });
 await page.reload();await page.locator('#cloud-loading').waitFor({state:'detached'});await page.addScriptTag({content:fs.readFileSync(zipLibrary,'utf8')});await page.locator('[data-view="attendance"]').click();
 assert.equal(await page.locator('.att-actions [data-sirce-export-listados]').count(),1);assert.equal(await page.locator('.catalog-toolbar [data-sirce-export-listados]').count(),0);assert.equal(await page.locator('.catalog-toolbar [data-sirce-export-zip]').textContent(),'↧ Exportar listados de cursos para SIRCE');
 await page.locator('#att-search').fill('CURSO FILTRADO');await page.locator('#att-f-desde').fill('2026-01-09');await page.locator('#att-f-desde').dispatchEvent('change');await page.locator('#att-f-hasta').fill('2026-01-10');await page.locator('#att-f-hasta').dispatchEvent('change');
 const before=await page.evaluate(()=>JSON.stringify(window.__testDb.state['samara.attendance.v1']));let downloads=0;page.on('download',()=>downloads++);const downloaded=page.waitForEvent('download');await page.locator('[data-sirce-export-zip]').click();
 await page.click('[data-sr="preview"]');
 assert.equal(await page.locator('.ssr-row').count(),2);
 await page.click('[data-sr="download"]');
 const file=await downloaded;assert.ok(file.suggestedFilename().endsWith('.zip'));const output=process.env.SAMARA_TEST_ZIP_OUTPUT||'/tmp/samara-filtered.zip';await file.saveAs(output);const zip=await Zip.loadAsync(fs.readFileSync(output));const names=Object.keys(zip.files);assert.equal(names.length,2);assert.ok(names.some(name=>name.includes('0001')));assert.ok(names.some(name=>name.includes('0002')));assert.ok(!names.some(name=>name.includes('0003')));
 for(const name of names){assert.ok(name.endsWith('.xlsx'));const excel=await Zip.loadAsync(await zip.file(name).async('uint8array')),sheet=await excel.file('xl/worksheets/sheet1.xml').async('string');assert.ok(sheet.includes('EIGM750523MBCSRN00'));assert.ok(sheet.includes('<c r="U2"><v>'+'873691'+'</v></c>'));assert.ok(!sheet.includes('NO-DEBE-SALIR'));}
 assert.equal(await page.evaluate(()=>JSON.stringify(window.__testDb.state['samara.attendance.v1'])),before);await page.locator('#sirce-zip-cancel').click();
 await page.click('[data-sr="close"]');
 await page.locator('[data-att="vertodos"]').click();await page.locator('[data-sirce-export-zip]').click();
 assert.equal(await page.locator('.ssr-row input:checked').count(),4);
 assert.equal(downloads,1);
 await page.click('#ssr-tab-1');
 assert.equal(await page.locator('.ssr-row').count(),1);
 const single=page.waitForEvent('download');
 await page.click('[data-sr="excel"]');
 const pending=await single;
 assert.match(pending.suggestedFilename(),/sin-clave/);
 const blank=await Zip.loadAsync(fs.readFileSync(await pending.path()));
 const sheet=await blank.file('xl/worksheets/sheet1.xml').async('string');
 assert.match(sheet,/<c r="K2" t="inlineStr"><is><t xml:space="preserve"><\/t><\/is><\/c>/);
 assert.match(sheet,/r="U2"/);
 await page.click('[data-sr="close"]');
 await page.locator('#att-search').fill('SIN COINCIDENCIAS');await page.locator('[data-sirce-export-zip]').click();assert.equal(downloads,2);assert.ok((await page.locator('#toast').textContent()).includes('No hay listados'));
 await page.locator('[data-att="vertodos"]').click();await page.locator('#att-f-hasta').fill('2026-01-10');await page.locator('#att-f-hasta').dispatchEvent('change');await page.evaluate(()=>{const original=SirceListados.workbook;SirceListados.workbook=async result=>{await new Promise(resolve=>setTimeout(resolve,250));return original(result);};});await page.locator('[data-sirce-export-zip]').click();
 await page.click('[data-sr="preview"]');await page.click('[data-sr="download"]');
 await page.locator('#sirce-zip-cancel').click();await page.waitForFunction(()=>document.querySelector('#sirce-zip-status').textContent.includes('Exportación cancelada'));assert.equal(downloads,2);
 assert.deepEqual(errors,[]);await browser.close();console.log('OK: botones reubicados, ZIP con dos Excel reales filtrados y establecimiento del empleado independiente del lugar del curso, sin cambios de datos, descarga sin clave, filtro vacío y cancelación sin descarga.');
})().catch(error=>{console.error(error);process.exit(1)});
