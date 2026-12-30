const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.join(__dirname,'../SAMARA/ACTUALIZAR');function include(name){const file=path.join(root,name+'.html');return fs.existsSync(file)?fs.readFileSync(file,'utf8'):'<script>window.seedData={positions:[],matrixPositions:[],courses:[]};window.sirceAreaThemes=[];</script>';}
const html=include('Index').replace(/<\?!= include\('([^']+)'\); \?>/g,(_,name)=>include(name)).replace(/<\?= initialView \?>/g,'dashboard').replace(/<script\b[^>]*\bsrc=[^>]*>[\s\S]*?<\/script>/gi,'');
(async()=>{const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});const page=await browser.newPage({viewport:{width:1440,height:1000}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(()=>{
 const state={'samara.demoEmployees.v1':true,'samara.attendanceMigration.v1':true,'samara.employees.v2':['1','2','3'].map(no=>({no,curp:no.repeat(18),names:'PERSONA '+no,paternal:'EJEMPLO',company:no==='3'?'TACNA':'SAMARA',position:'OPERADOR',department:'PRODUCCIÓN',classification:'D',activeStatus:'Activo'})),'samara.positions.v2':[{job:'OPERADOR',department:'PRODUCCIÓN',classification:'D',activeStatus:'Activo'}],'samara.matrixPositions.v2':[{id:'mp',job:'OPERADOR',department:'PRODUCCIÓN',classification:'D',applies:{}}],'samara.matrixDepartments.v1':[{id:'dep',name:'PRODUCCIÓN',activeStatus:'Activo'}],'samara.courses.v2':[{code:'RH-SAMARA001',name:'INDUCCIÓN RECURSOS HUMANOS',department:'RH',entity:'SAMARA',activeStatus:'Activo',objectiveCode:'1',objectiveCatalogVersion:'sirce-v1',applicablePositions:['mp'],instructorIds:[],duration:1,sirce:'Sí',attendanceEvidence:'Listado de asistencia',competenceEvidence:'Carta acreditación',program:{competence:'Evaluación escrita'}}],'samara.instructors.v1':[],'samara.attendance.v1':[{id:'lista',cursoCodigo:'RH-SAMARA001',cursoNombre:'INDUCCIÓN RECURSOS HUMANOS',fecha:'2026-10-15',estado:'Validada',objectiveCatalogVersion:'sirce-v1',encabezado:{objetivo:'1',instructor:'INSTRUCTOR DEMO'},asistentes:[{numero:'1',estado:'ok',firmo:true}]}]};let db=JSON.parse(localStorage.getItem('program-test')||'null')||{state,revision:1};sessionStorage.setItem('samara.session','demo');window.__db=db;
 function runner(success,failure){return new Proxy({},{get:(_,method)=>method==='withSuccessHandler'?cb=>runner(cb,failure):method==='withFailureHandler'?cb=>runner(success,cb):(...args)=>setTimeout(()=>{try{let result;if(method==='api_loadAppState')result=structuredClone(db);else if(method==='api_saveAppState'){if(args[1]!==db.revision)result={conflict:true};else{Object.assign(db.state,structuredClone(args[0]));result={revision:++db.revision};localStorage.setItem('program-test',JSON.stringify(db));}}else if(method==='api_authMe')result={id:'rh',name:'RECURSOS HUMANOS',role:'admin',username:'rh'};else if(method==='api_listadosHistoricos')result=[];else throw Error(method);success(result);}catch(e){failure(e);}},0)});}window.google={script:{run:runner(()=>{},()=>{})}};
});
await page.route('https://samara.test/',r=>r.fulfill({contentType:'text/html',body:html}));await page.route('**/*',r=>r.request().url()==='https://samara.test/'?r.fallback():r.abort());await page.goto('https://samara.test/');await page.locator('#cloud-loading').waitFor({state:'detached'});
await page.locator('[data-view="program"]').click();await page.locator('#add-program').click();await page.locator('#program-course-search').fill('recursos');await page.locator('#program-course-search-results [role="option"]').first().click();assert.ok((await page.locator('#program-population').textContent()).includes('2 empleados'));assert.equal(await page.locator('#program-form input[type="date"],#program-form input[type="time"]').count(),0);
const size=await page.locator('#program-dialog').evaluate(el=>({width:el.clientWidth,scroll:el.scrollWidth,height:el.clientHeight,scrollHeight:el.scrollHeight}));assert.ok(size.width>850);assert.equal(size.scroll,size.width);assert.equal(size.scrollHeight,size.height);await page.screenshot({path:'/tmp/samara-programa-dialog.png'});assert.equal(await page.locator('#program-dialog .close-dialog').count(),1);await page.locator('#program-form [name="month"][value="10"]').check();await page.locator('#program-form [name="month"][value="11"]').check();await page.locator('#program-form [name="comments"]').fill('CAPACITACIÓN MENSUAL');await page.locator('#program-form [type="submit"]').click();await page.locator('#program-dialog').waitFor({state:'hidden'});assert.equal(await page.locator('.program-card').count(),1);assert.deepEqual(await page.locator('.program-card').first().locator('.program-counts b').allTextContents(),['2','1','1','0']);
await page.locator('[data-program-detail]').first().click();assert.equal(await page.locator('#program-detail-body tbody tr').count(),2);assert.ok((await page.locator('#program-detail-body').textContent()).includes('Capacitado'));assert.ok((await page.locator('#program-detail-body').textContent()).includes('Pendiente de capacitación'));const pendingDownload=page.waitForEvent('download');await page.locator('[data-program-pending]').click();const pendingCsv=fs.readFileSync(await (await pendingDownload).path(),'utf8');assert.ok(pendingCsv.includes('PERSONA 2 EJEMPLO'));assert.ok(!pendingCsv.includes('PERSONA 1 EJEMPLO'));assert.ok(pendingCsv.includes('Departamento'));await page.locator('#program-detail [data-program-close]').last().click();
await page.locator('#program-month').selectOption('11');assert.equal(await page.locator('.program-card').count(),1);assert.deepEqual(await page.locator('.program-card .program-counts b').allTextContents(),['2','1','1','0']);await page.locator('#program-month').selectOption('');
await page.locator('#add-program').click();await page.locator('#program-course-search').fill('recursos');await page.locator('#program-course-search-results [role="option"]').first().click();await page.locator('#program-form [name="month"][value="12"]').check();await page.locator('#program-form [type="submit"]').click();assert.ok((await page.locator('#program-error').textContent()).includes('ya está programado'));await page.locator('#program-dialog [data-program-close]').last().click();
await page.reload();await page.locator('#cloud-loading').waitFor({state:'detached'});await page.locator('[data-view="program"]').click();assert.equal(await page.locator('.program-card').count(),1);
await page.locator('#add-program').click();await page.locator('#program-course-search').fill('RH-SAMARA001');await page.locator('#program-course-search-results [role="option"]').first().click();await page.locator('#program-form [name="year"]').fill('2025');await page.locator('#program-form [name="month"][value="10"]').check();await page.locator('#program-form [type="submit"]').click();await page.locator('#program-dialog').waitFor({state:'hidden'});assert.equal(await page.locator('.program-year').count(),2);await page.reload();await page.locator('#cloud-loading').waitFor({state:'detached'});await page.locator('[data-view="program"]').click();assert.equal(await page.locator('.program-year[open]').count(),1);assert.equal(await page.locator('.program-year').first().getAttribute('data-program-year'),'2026');await page.locator('.program-year[data-program-year="2025"] summary').click();assert.equal(await page.locator('.program-year[open]').count(),2);await page.locator('.program-year[data-program-year="2025"] summary').click();
await page.evaluate(()=>{window.print=()=>window.__print=true;});await page.locator('#program-print').click();await page.waitForFunction(()=>window.__print);assert.ok((await page.locator('#print-stage').textContent()).includes('FT-RH-012'));assert.ok((await page.locator('#print-stage').textContent()).includes('PROGRAMA ANUAL DE CAPACITACIÓN'));assert.ok((await page.locator('#print-stage').textContent()).includes('30-Noviembre-2026'));assert.ok((await page.locator('#print-stage').textContent()).includes('Carta acreditación'));assert.ok(!(await page.locator('#print-stage').textContent()).includes('Por definir'));assert.equal(await page.locator('.ft012-table').first().locator('col').count(),21);assert.ok((await page.locator('#print-stage').textContent()).includes('TODOS LOS PUESTOS'));assert.equal(await page.locator('#print-stage .ft012-check:has-text("✓")').count(),3);await page.emulateMedia({media:'print'});await page.pdf({path:'/tmp/samara-programa-mensual.pdf',landscape:true,preferCSSPageSize:true,printBackground:true});await page.emulateMedia({media:'screen'});await page.locator('[data-program-print-year="2025"]').click();assert.equal(await page.locator('#print-stage .program-print-sheet').count(),1);assert.ok((await page.locator('#print-stage .ft012-objective').textContent()).includes('2025'));await page.screenshot({path:'/tmp/samara-programa-mensual.png',fullPage:true});
await page.locator('[data-program-delete]').first().click();await page.locator('.app-confirm [data-answer="accept"]').click();await page.waitForFunction(()=>!document.querySelector('.program-year[data-program-year="2026"]'));assert.equal(await page.evaluate(()=>window.__db.state['samara.attendance.v1'].length),1);await page.locator('[data-view="attendance"]').click();await page.locator('[data-att="nueva"]').click();await page.locator('[data-att="manual"]').click();await page.locator('#att-course-search').fill('recursos');await page.locator('#att-course-search-results [role="option"]').first().click();assert.equal(await page.locator('#att-curso').inputValue(),'RH-SAMARA001');await page.locator('#att-course-search').fill('induccion');assert.equal(await page.locator('#att-course-search').inputValue(),'induccion');await page.locator('#att-course-search').press('ArrowDown');await page.locator('#att-course-search').press('Enter');assert.equal(await page.locator('#att-curso').inputValue(),'RH-SAMARA001');await page.locator('[data-att="cancelar"]').click();await page.locator('[data-view="program"]').click();await page.setViewportSize({width:390,height:844});await page.locator('#add-program').click();assert.ok(await page.locator('#program-dialog').evaluate(el=>el.scrollWidth<=el.clientWidth));await page.locator('#program-dialog .close-dialog').click();
await page.setViewportSize({width:1440,height:1000});await page.evaluate(()=>{const db=window.__db,base=db.state['samara.courses.v2'][0];db.state['samara.courses.v2']=Array.from({length:65},(_,i)=>({...base,code:'RH-SAMARA'+String(i+1).padStart(3,'0'),attendanceEvidence:'Listado de asistencia',competenceEvidence:'Evaluación escrita'}));db.state['samara.courseProgram.v1']=db.state['samara.courses.v2'].map((c,i)=>({id:'stress-'+i,courseCode:c.code,year:2026,months:[1,2,3],comments:'COMENTARIO '+i}));localStorage.setItem('program-test',JSON.stringify(db));});await page.reload();await page.locator('#cloud-loading').waitFor({state:'detached'});await page.locator('[data-view="program"]').click();await page.evaluate(()=>{window.print=()=>window.__print=true;});await page.locator('#program-print').click();await page.waitForFunction(()=>window.__print);await page.emulateMedia({media:'print'});await page.pdf({path:'/tmp/samara-ft012-multipage.pdf',preferCSSPageSize:true,printBackground:true});require('node:child_process').execFileSync('python',['-c',"import fitz; p=fitz.open('/tmp/samara-ft012-multipage.pdf'); t=''.join(x.get_text() for x in p); assert len(p)>1; assert all('RH-SAMARA'+str(i).zfill(3) in t for i in range(1,66)); assert t.count('PROGRAMA ANUAL DE CAPACITACIÓN')==len(p); assert 'Evaluación escrita' in t"]);
await page.emulateMedia({media:'screen'});
await page.evaluate(()=>{
 const db=window.__db,state=db.state;
 state['samara.courseProgram.v1']=[];
 const base=state['samara.courses.v2'][0];
 state['samara.courses.v2']=[{...base,frequency:'1era vez ingreso'}, {...base,code:'EHS-001',name:'PRIMEROS AUXILIOS',frequency:'1 vez anual',emergencyBrigadesOnly:true,applicablePositions:[]}];
 state['samara.employees.v2'][0].hireDate='2025-05-01';
 state['samara.employees.v2'][1].contractStart='2026-05-01';
 state['samara.attendance.v1'][0].cursoCodigo='EHS-001';
 localStorage.setItem('program-test',JSON.stringify(db));
});
async function reloadProgram(){
 await page.reload();
 await page.locator('#cloud-loading').waitFor({state:'detached'});
 await page.locator('[data-view="program"]').click();
}
await reloadProgram();
await page.locator('#add-program').click();
const frm=page.locator('#program-form'),preview=frm.locator('#program-population');
const choose=async text=>{
 await frm.locator('#program-course-search').fill(text);
 await frm.locator('[role="option"]').first().click();
};
await choose('RH-SAMARA001');
await frm.locator('[name=year]').fill('2024');
assert.match(await preview.innerText(),/0 empleados/);
await frm.locator('[name=year]').fill('2026');
assert.match(await preview.innerText(),/1 empleado activo/);
await page.locator('#program-dialog').screenshot({path:'/tmp/Programa-Ingreso.png',animations:'disabled'});
await choose('EHS-001');
const toggle=frm.locator('[name=manualMembers]');
assert.equal(await toggle.isChecked(),false);
await frm.locator('[name=month][value="10"]').check();
assert.match(await preview.innerText(),/1 participante con firma/);
await preview.locator('summary').click();
await page.locator('#program-dialog').screenshot({path:'/tmp/Programa-Brigadas.png',animations:'disabled'});
await toggle.check();
assert.ok(await frm.locator('[name=member][value="1"]').isChecked());
await toggle.uncheck();
await frm.locator('[name=month][value="10"]').uncheck();
await frm.locator('[name=month][value="11"]').check();
assert.match(await preview.innerText(),/0 participantes/);
const savePlan=async()=>{
 await frm.locator('[type=submit]').click();
 await page.locator('#program-dialog').waitFor({state:'hidden',timeout:4000});
};
await savePlan();
assert.equal(await page.evaluate(()=>window.__db.state['samara.courseProgram.v1'][0].memberKeys),undefined);
await page.evaluate(()=>{
 const db=window.__db;
 db.state['samara.attendance.v1'][0].fecha='2026-11-01';
 localStorage.setItem('program-test',JSON.stringify(db));
});
await reloadProgram();
assert.deepEqual(await page.locator('.program-counts b').allTextContents(),['1','1','0','0']);
await page.locator('[data-program-edit]').first().click();
assert.equal(await toggle.isChecked(),false);
await toggle.check();
await frm.locator('[name=member][value="2"]').check();
await savePlan();
await reloadProgram();
assert.deepEqual(await page.locator('.program-counts b').allTextContents(),['2','1','1','0']);
await page.locator('[data-program-edit]').first().click();
assert.ok(await toggle.isChecked());
await toggle.uncheck();
await savePlan();
assert.deepEqual(await page.locator('.program-counts b').allTextContents(),['1','1','0','0']);
// Una lista conserva a todos los asistentes, aunque su situación laboral cambie.
await page.evaluate(()=>{
 const db=window.__db,state=db.state;
 const course=state['samara.courses.v2'].find(c=>c.code==='EHS-001');
 course.name='Búsqueda y Rescate';
 state['samara.courseProgram.v1'][0].months=[6];
 const people=Array.from({length:13},(_,i)=>({...state['samara.employees.v2'][0],
  no:String(i+1),curp:String(i+1).padStart(18,'0'),names:'PERSONA '+(i+1),
  activeStatus:i>=7&&i<12?'Inactivo':'Activo',company:i===12?'TACNA':'SAMARA'}));
 state['samara.employees.v2']=people;
 state['samara.attendance.v1']=[{id:'rescate',fecha:'2026-06-08',cursoCodigo:course.code,estado:'Validada',
  encabezado:{instructor:'INSTRUCTOR DE EJEMPLO'},asistentes:people.map(e=>({numero:e.no,firmo:true,estado:'ok'}))}];
 localStorage.setItem('program-test',JSON.stringify(db));
});
await reloadProgram();
const detail=page.locator('#program-detail'),notes=detail.locator('.program-inactive-note');
await page.locator('[data-program-detail]').click();
assert.deepEqual(await notes.allTextContents(),['5 de los 13 asistentes están actualmente inactivos.']);
assert.deepEqual(await detail.locator('.program-counts b').allTextContents(),['7','7','0','0']);
assert.equal(await detail.locator('tbody tr').count(),7);
if(process.env.SCREENSHOTS)await detail.screenshot({path:'/tmp/programa-inactivos.png'});
await page.evaluate(()=>{
 const db=window.__db,state=db.state,people=state['samara.employees.v2'];
 for(const e of people.slice(7,11))e.activeStatus='Activo';
 const lists=state['samara.attendance.v1'];
 lists.push({...lists[0],id:'activos',asistentes:[{numero:'1'},{numero:'99999'}]},
            {...lists[0],id:'curp',asistentes:[{curp:people[11].curp}]});
 localStorage.setItem('program-test',JSON.stringify(db));
});
await reloadProgram();
await page.locator('[data-program-detail]').click();
assert.deepEqual(await notes.allTextContents(),['1 de los 13 asistentes está actualmente inactivo.','El asistente está actualmente inactivo.']);
assert.deepEqual(await detail.locator('.program-counts b').allTextContents(),['11','11','0','0']);
assert.deepEqual(errors,[]);await browser.close();console.log('OK: periodo acumulado, años expandibles, modal sin barras en escritorio y sin desbordamiento móvil, cierre uniforme, búsqueda por nombre/código en programa y asistencia, persistencia y PDF.');
})().catch(e=>{console.error(e);process.exit(1)});
