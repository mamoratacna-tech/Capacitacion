const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.join(__dirname,'../SAMARA/ACTUALIZAR');
function include(name){const file=path.join(root,name+'.html');return fs.existsSync(file)?fs.readFileSync(file,'utf8'):'<script>window.seedData={positions:[],matrixPositions:[],courses:[]};window.sirceAreaThemes=[];</script>';}
const html=include('Index').replace(/<\?!= include\('([^']+)'\); \?>/g,(_,name)=>include(name)).replace(/<\?= initialView \?>/g,'dashboard').replace(/<script\b[^>]*\bsrc=[^>]*>[\s\S]*?<\/script>/gi,'');
async function test(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1370,height:980}}),errors=[];
  page.setDefaultTimeout(5500);
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await page.addInitScript(()=>{
    const employees=['María Ruiz','Ana López','Luis García','Leo Ortiz','Pedro León','Elena Soto','Isabel Ramos'].map((name,i)=>({
      no:String(5011+i),curp:String.fromCharCode(65+i).repeat(18),names:name.split(' ')[0],paternal:name.split(' ')[1],
      position:'OPERADOR',department:'PRODUCCIÓN',classification:'D',company:i===6?'TACNA':'SAMARA',
      studies:i===2?'3':'2',proofDocType:'2',institutionType:'1',activeStatus:i===3?'Inactivo':'Activo'
    }));
    const db=window.db=JSON.parse(localStorage.getItem('preview-db'))||{revision:1,state:{
      'samara.demoEmployees.v1':true,'samara.attendanceMigration.v1':true,'samara.employees.v2':employees,
      'samara.positions.v2':[{job:'OPERADOR',department:'PRODUCCIÓN',classification:'D'}],
      'samara.matrixPositions.v2':[{job:'OPERADOR',department:'PRODUCCIÓN',id:'op',classification:'D'}],
      'samara.matrixDepartments.v1':[{name:'PRODUCCIÓN',id:'prod'}]
    }};
    sessionStorage.setItem('samara.session','sample');
    function runner(ok,fail){
      return new Proxy({},{get(_,method){
        if(method==='withSuccessHandler')return f=>runner(f,fail);
        if(method==='withFailureHandler')return f=>runner(ok,f);
        return (...args)=>setTimeout(()=>{
          if(method==='api_loadAppState')return ok(structuredClone(db));
          if(method==='api_listadosHistoricos')return ok([]);
          if(method!=='api_saveAppState')return fail(Error(method));
          if(db.revision!==args[1])return ok({conflict:true});
          Object.assign(db.state,structuredClone(args[0]));db.revision++;
          localStorage.setItem('preview-db',JSON.stringify(db));
          ok({revision:db.revision});
        },10);
      }});
    }
    window.google={script:{run:runner(()=>{},()=>{})}};
  });
  await page.route('**/*',r=>r.request().url()==='https://samara.test/'?r.fulfill({contentType:'text/html',body:html}):r.abort());
  const click=sel=>page.locator(sel).click();
  const load=async()=>{
    await page.goto('https://samara.test/');
    await page.locator('#cloud-loading').waitFor({state:'detached'});
    await click('[data-view="people"]');
  };
  const upload=async()=>{
    await click('#import-active-employees');
    const rows=[
      ['Número','CURP','Nombres','Apellido paterno','Estudios','Tipo Doc. Probatorio','Tipo de Institución','Puesto','Departamento','Planta'],
      ['5011','','','','3-Secundaria','2','2','','','Planta 1'],
      ['5012','','','','1-Ninguno','0','0','','',''],
      ['5013','','','','Secundaria','0','0','','',''],
      ['5014','','','','','','','','',''],
      ['5015','','','','','','','','','Planta 2'],
      ['6012','X'.repeat(18),'Carlos','Medina','3','0','0','TÉCNICO DE PRUEBAS','LABORATORIO','Planta 2']
    ];
    await page.locator('#employee-file').setInputFiles({name:'Activos.csv',mimeType:'text/csv',buffer:Buffer.from(rows.map(r=>r.join(',')).join('\r\n'))});
    await page.waitForSelector('#ei-summary');
  };
  const dialog=page.locator('#employee-import-dialog'),next=()=>click('#employee-import-dialog .dialog-actions .primary:visible');
  const snap=async name=>{if(process.env.SCREENSHOTS)await dialog.screenshot({path:'/tmp/activos-'+name+'.png'});};
  await load();await upload();
  assert.deepEqual(await page.locator('.ei-tabs button span').allTextContents(),['1','1','1','3','2','1','1','0']);
  await snap('resumen');
  await click('#ei-schools');
  assert.equal(await page.locator('.ei-lock').count(),2);
  assert.equal(await page.locator('[data-school-row]:checked').count(),1);
  assert.match(await page.textContent('#ei-panel'),/Ninguna/);
  await snap('estudios');
  await click('[data-school-row]');
  await click('#ei-jobs');
  await page.selectOption('[data-import-class="TÉCNICO DE PRUEBAS|LABORATORIO"]','I');
  await click('#ei-schools');
  assert.equal(await page.isChecked('[data-school-row]'),false);
  await click('#employee-import-complete');
  assert.equal(await page.textContent('#ei-leavers span'),'0');
  await click('#employee-import-complete');
  await next();
  assert.equal(await page.isVisible('#employee-import-apply'),true);
  await snap('final');
  await page.getByRole('button',{name:'Volver',exact:true}).click();
  await click('#ei-schools');
  assert.equal(await page.isChecked('[data-school-row]'),false);
  await page.setViewportSize({width:390,height:844});
  for(const tab of ['summary','leavers','newPeople','returning','schools','other','jobs','areas','vacant']){
    await click('#ei-'+tab);
    assert.equal(await dialog.evaluate(d=>d.scrollWidth<=d.clientWidth),true,tab);
  }
  await page.setViewportSize({width:1370,height:980});
  await next();
  await click('#employee-import-apply');
  await dialog.waitFor({state:'hidden'});
  await load();
  const people=()=>page.evaluate(()=>window.db.state['samara.employees.v2']);
  let saved=await people();
  assert.deepEqual(saved.slice(0,3).map(e=>[e.studies,e.proofDocType,e.institutionType]),[['2','2','1'],['2','2','1'],['3','2','1']]);
  assert.equal(saved[0].plant,'Planta 1');
  assert.equal(saved[3].activeStatus,'Activo');
  assert.equal(saved[5].activeStatus,'Inactivo');
  assert.equal(saved[6].activeStatus,'Activo');
  assert.deepEqual([saved[7].proofDocType,saved[7].institutionType,saved[7].classification],['5','3','I']);
  await upload();await click('#ei-schools');
  assert.ok(await page.isChecked('[data-school-row]'));
  await next();await click('#employee-import-apply');await dialog.waitFor({state:'hidden'});
  saved=await people();
  assert.deepEqual([saved[0].studies,saved[0].proofDocType,saved[0].institutionType],['3','2','2']);
  assert.equal(saved.length,8);assert.deepEqual(errors,[]);
  console.log('OK revisión de activos, protección escolar, selección persistente, carga completa/parcial, recarga y móvil.');
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1});
