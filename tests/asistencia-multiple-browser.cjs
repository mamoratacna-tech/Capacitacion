const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.join(__dirname,'../SAMARA/ACTUALIZAR');
function include(name){
  const file=path.join(root,name+'.html');
  return fs.existsSync(file)?fs.readFileSync(file,'utf8'):'<script>window.seedData={positions:[],matrixPositions:[],courses:[]};window.sirceAreaThemes=[];</script>';
}
const html=include('Index').replace(/<\?!= include\('([^']+)'\); \?>/g,(_,name)=>include(name))
  .replace(/<\?= initialView \?>/g,'dashboard').replace(/<script\b[^>]*\bsrc=[^>]*>[\s\S]*?<\/script>/gi,'');
function mockSheets(){
  sessionStorage.setItem('samara.session','valid-session');
  const employees=['Ana Ruiz','Sofía Rivera','Mateo Reyes','Luis García'].map((name,i)=>({
    no:String(5011+i),names:name.split(' ')[0],paternal:name.split(' ')[1],company:'SAMARA',position:'OPERADOR',department:'PRODUCCIÓN'
  }));
  const courses=['Inducción de Seguridad e Higiene','Lectura de planos','Inducción Recursos Humanos'].map((name,i)=>({
    name,code:['EHS-SAMARA001','PRO-SAMARA002','RH-SAMARA003'][i],duration:String(i+1),modality:'Presencial',
    theme:'96',objectiveCode:'2',instructorClass:'Interno',instructorIds:[['a'],['b'],['a','c']][i],sirce:'Sí'
  }));
  const instructors=['Diana Torres','Andrés García','Mariana López'].map((employeeName,i)=>({
    id:'abc'[i],employeeName,type:'Interno',authorizedCourses:courses.filter(c=>c.instructorIds.includes('abc'[i])).map(c=>({courseCode:c.code,certificationDate:'2025-01-01'}))
  }));
  const state={'samara.demoEmployees.v1':true,'samara.attendanceMigration.v1':true,'samara.employees.v2':employees,
    'samara.courses.v2':courses,'samara.instructors.v1':instructors,'samara.attendance.v1':[{
      id:'original',fecha:'2025-04-10',cursoCodigo:courses[0].code,cursoNombre:courses[0].name,
      encabezado:{lugar:'Planta 1',instructor:'Anterior'},sirceDatos:{claveCurso:'ANTERIOR'},lecturaTexto:'Evidencia',
      asistentes:['5011','5012','5013','5011','9999'].map(numero=>({numero,firmo:false,escrito:'Anterior'}))
    }]};
  const db=window.db=JSON.parse(localStorage.getItem('test-db'))||{state,revision:1};
  window.writes=0;
  function runner(success,failure){
    return new Proxy({},{get(_,method){
      if(method==='withSuccessHandler')return cb=>runner(cb,failure);
      if(method==='withFailureHandler')return cb=>runner(success,cb);
      return (...args)=>setTimeout(()=>{
        try{
          if(method==='api_loadAppState')return success(structuredClone(db));
          if(method==='api_listadosHistoricos')return success([]);
          if(method!=='api_saveAppState')throw Error(method);
          if(args[1]!==db.revision)return success({conflict:true});
          if(args[0]['samara.attendance.v1']){
            if(window.failSave){window.failSave=false;throw Error('Prueba de desconexión');}
            window.writes++;
          }
          Object.assign(db.state,structuredClone(args[0]));
          db.revision++;
          localStorage.setItem('test-db',JSON.stringify(db));
          success({revision:db.revision});
        }catch(error){failure(error);}
      },30);
    }});
  }
  window.google={script:{run:runner(()=>{},()=>{})}};
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const page=await browser.newPage({locale:'es-MX',viewport:{width:1440,height:1050}}),errors=[];
  page.setDefaultTimeout(4500);
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  await page.addInitScript(mockSheets);
  await page.route('**/*',route=>route.request().url()==='https://samara.test/'?route.fulfill({contentType:'text/html',body:html}):route.abort());
  const click=sel=>page.locator(sel).click();
  const load=async()=>{
    await page.goto('https://samara.test/');
    await page.locator('#cloud-loading').waitFor({state:'detached'});
    await click('[data-view="attendance"]');
  };
  const multi=async()=>{await click('[data-att="nueva"]');await click('[data-att="multiple"]');};
  const lists=()=>page.evaluate(()=>window.db.state['samara.attendance.v1']);
  await load();
  await multi();
  await page.fill('#am-date','2026-05-18');
  await page.selectOption('#am-plant','Planta 2');
  for(let i=0;i<2;i++){
    await click('[data-pick="reuse"]');
    await click('[data-option="0"]');
  }
  assert.equal(await page.textContent('#am-people'),'3');
  assert.match(await page.textContent('#am-message'),/Sin registro en Personal: 1/);
  await click('[data-pick="person"]');
  await page.fill('.am-picker input','garcia');
  await click('.am-options button');
  await click('.am-picker .primary');
  await click('[data-pick="course"]');
  for(let i=0;i<3;i++)await click('[data-option="'+i+'"]');
  assert.equal(await page.locator('.am-options button:enabled').count(),0);
  await click('.am-picker .primary');
  assert.equal(await page.locator('[data-ins="0"] option').count(),2);
  assert.equal(await page.locator('#am-grid input:checked').count(),12);
  await click('#am-save');
  assert.match(await page.textContent('#am-message'),/instructor/);
  await page.selectOption('[data-ins="2"]','c');
  await click('#am-save');
  assert.match(await page.textContent('#am-message'),/firmas/);
  assert.equal((await lists()).length,1);
  await page.check('#am-signed');
  await click('[data-course="2"][data-person="3"]');
  assert.equal(await page.isChecked('#am-signed'),false);
  assert.deepEqual(await page.locator('[data-count]').allTextContents(),['4 de 4','4 de 4','3 de 4']);
  await page.check('#am-signed');
  const modal=page.locator('dialog.att-multi').first();
  if(process.env.SCREENSHOTS)await modal.screenshot({path:'/tmp/SAMARA-Multiple.png'});
  await page.setViewportSize({width:390,height:844});
  assert.ok(await modal.evaluate(d=>d.scrollWidth<=d.clientWidth));
  if(process.env.SCREENSHOTS)await modal.screenshot({path:'/tmp/SAMARA-Movil.png'});
  await page.setViewportSize({width:1440,height:1050});
  const before=await page.evaluate(()=>window.writes);
  await page.evaluate(()=>{const b=document.querySelector('#am-save');b.click();b.click();});
  await modal.waitFor({state:'detached'});
  assert.equal(await page.evaluate(()=>window.writes),before+1);
  await load();
  const saved=await lists(), docs=saved.slice(0,3);
  assert.equal(saved.length,4);
  assert.equal(new Set(saved.map(x=>x.id)).size,4);
  assert.deepEqual(docs.map(x=>x.asistentes.length),[4,4,3]);
  assert.deepEqual(docs.map(x=>x.encabezado.duracion),['1','2','3']);
  assert.deepEqual(docs.map(x=>x.sirceInstructorId),['a','b','c']);
  assert.equal(saved[3].sirceDatos.claveCurso,'ANTERIOR');
  for(const x of docs){
    assert.equal(x.encabezado.lugar,'Planta 2');
    assert.equal(x.sirceDatos.inicio,'2026-05-18');
    assert.equal(x.sirceDatos.claveCurso,'');
    assert.ok(!x.lecturaTexto);
    assert.ok(x.asistentes.every(a=>a.firmo&&!a.escrito&&a.estado==='ok'));
    assert.equal(x.estado,'Validada');
  }
  await click('[data-att="abrir"][data-id="'+docs[0].id+'"]');
  await page.fill('#att-fecha','2026-05-19');
  await click('#att-save');
  await page.locator('#att-fecha').waitFor({state:'detached'});
  assert.deepEqual((await lists()).slice(0,3).map(x=>x.fecha),['2026-05-19','2026-05-18','2026-05-18']);
  await multi();
  await page.fill('#am-date','2026-05-19');
  await page.selectOption('#am-plant','Planta 1');
  for(const kind of ['course','person']){
    await click('[data-pick="'+kind+'"]');
    await click('[data-option="0"]');
    await click('.am-picker .primary');
  }
  await page.check('#am-signed');
  await click('#am-save');
  await click('.app-confirm [data-answer="cancel"]');
  await page.waitForFunction(()=>!document.querySelector('#am-save').disabled);
  assert.equal((await lists()).length,4);
  await page.fill('#am-date','2026-05-20');
  await page.check('#am-signed');
  await page.evaluate(()=>{window.failSave=true;});
  await click('#am-save');
  await page.waitForFunction(()=>document.querySelector('#am-save')?.textContent==='Reintentar guardado');
  assert.equal((await lists()).length,4);
  await click('#am-save');
  await modal.waitFor({state:'detached'});
  assert.equal((await lists()).length,5);
  assert.deepEqual(errors,[]);
  console.log('OK captura múltiple, reutilización, validaciones, persistencia y edición independiente');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
