const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('SAMARA/ACTUALIZAR/Programa.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1],sandbox={window:{}};vm.runInNewContext(source,sandbox);const {population,coverage}=sandbox.window.SamaraProgram;
const employee=(no,changes={})=>({no,names:'EMPLEADO '+no,position:'OPERADOR',department:'PRODUCCIÓN',company:'SAMARA',activeStatus:'Activo',classification:'D',...changes});
function fixture(){return {courses:[{code:'RH-001',name:'INDUCCIÓN',applicablePositions:['p1']}],positions:[{id:'p1',job:'OPERADOR',department:'PRODUCCIÓN',classification:'D'}],departments:[{name:'PRODUCCIÓN',aliases:['PROD']}],employees:[employee('1'),employee('2',{department:'PROD'}),employee('3',{company:'TACNA'}),employee('4',{activeStatus:'Inactivo'}),employee('5',{department:'CALIDAD'}),employee('6',{classification:'I'}),employee('7',{position:'GERENTE'})],attendance:[]};}
const plan={courseCode:'RH-001',year:2026,months:[10,11]};const list=(id,changes={})=>({id,cursoCodigo:'RH-001',fecha:'2026-10-15',estado:'Validada',asistentes:[{numero:'1',estado:'ok',firmo:true}],...changes});
test('La población exige SAMARA activo y puesto, departamento y clasificación aplicables, con alias',()=>{const ctx=fixture();assert.equal(population(ctx,ctx.courses[0]).map(e=>e.no).join(','),'1,2');ctx.courses[0].applicablePositions=[];assert.equal(population(ctx,ctx.courses[0]).length,0);});
test('Asistencias se acumulan durante el periodo sin duplicar personas y excluyen otras poblaciones',()=>{const ctx=fixture();ctx.attendance=[list('a'),list('dup'),list('otra-fecha',{fecha:'2026-11-01',asistentes:[{numero:'2',estado:'ok',firmo:true}]}),list('otro-curso',{cursoCodigo:'OTRO',asistentes:[{numero:'2',estado:'ok',firmo:true}]}),list('tacna',{asistentes:[{numero:'3',estado:'ok',firmo:true}]})];const r=coverage(ctx,plan,10);assert.equal(r.target.length,2);assert.equal(r.trained.length,1);assert.equal(r.pending[0].no,'2');assert.equal(r.lists.length,3);assert.equal(coverage(ctx,plan,11).trained.length,2);assert.equal(coverage(ctx,plan).trained.length,2);assert.equal(coverage(ctx,plan).pending.length,0);});
test('Solo firma, lista validada y asistente validado confirman; revisión nunca se suma a capacitados',()=>{const ctx=fixture();ctx.attendance=[list('rev',{estado:'Por validar',asistentes:[{numero:'1',estado:'ok',firmo:true},{numero:'2',estado:'wa',firmo:true}]}),list('sin-firma',{asistentes:[{numero:'2',estado:'ok',firmo:false}]})];let r=coverage(ctx,plan,10);assert.equal(r.trained.length,0);assert.equal(r.review.length,2);assert.equal(r.pending.length,2);ctx.attendance.push(list('confirmed'));r=coverage(ctx,plan,10);assert.equal(r.review.length,1);assert.equal(r.trained.length,1);});
test('Comisiones y brigadas no convierten toda la plantilla en población objetivo',()=>{const ctx=fixture();ctx.courses[0].cmcapOnly=true;ctx.courses[0].applicablePositions=[];assert.equal(coverage(ctx,plan,10).target.length,0);assert.equal(coverage(ctx,plan,10).unconfigured,true);const r=coverage(ctx,{...plan,memberKeys:['2','3','4']},10);assert.equal(r.target.length,1);assert.equal(r.target[0].no,'2');});
test('Una baja o cambio de matriz actualiza inmediatamente la población y no cuenta personas externas al objetivo',()=>{const ctx=fixture();ctx.attendance=[list('a')];assert.equal(coverage(ctx,plan,10).trained.length,1);ctx.employees[0].activeStatus='Inactivo';const r=coverage(ctx,plan,10);assert.equal(r.target.length,1);assert.equal(r.trained.length,0);ctx.positions=[];assert.equal(coverage(ctx,plan,10).target.length,0);});
test('Permisos del programa permiten referencias de cálculo pero no escritura en otros módulos',()=>{const createServer=require('./helpers/auth-server.cjs'),server=createServer(),user={role:'coordinator',permissions:{program:'view'}};const state={'samara.courseProgram.v1':[],'samara.courses.v2':[],'samara.employees.v2':[],'samara.matrixPositions.v2':[],'samara.attendance.v1':[],'samara.instructors.v1':[]};const filtered=server.context.authFilterState_({state,revision:1},user);assert.equal(Object.keys(filtered.state).length,5);assert.equal(server.context.authCan_(user,'program',true),false);assert.equal(server.context.authCan_(user,'courses',true),false);assert.equal(server.context.authCan_({role:'admin'},'program',true),true);assert.equal(server.context.authCan_({role:'coordinator',permissions:{courses:'edit'}},'program',false),false);});

test('El periodo respeta meses seleccionados y año, y acumula sin reiniciar al filtrar un mes',()=>{const ctx=fixture();ctx.attendance=[list('enero',{fecha:'2026-01-03'}),list('octubre'),list('noviembre',{fecha:'2026-11-01',asistentes:[{numero:'1',estado:'ok',firmo:true},{numero:'2',estado:'ok',firmo:true}]}),list('otro-año',{fecha:'2025-10-10'})];assert.equal(coverage(ctx,plan).lists.length,2);assert.equal(coverage(ctx,plan).trained.length,2);assert.equal(coverage(ctx,plan,10).trained.length,1);assert.equal(coverage(ctx,plan,11).trained.length,2);});
test('Buscador encuentra nombre, código, acentos y errores pequeños con coincidencias exactas primero',()=>{const rank=sandbox.window.SamaraCoursePicker.rank,options=[{value:'RH-001',text:'RH-001 · INDUCCIÓN RECURSOS HUMANOS'},{value:'EHS-001',text:'EHS-001 · SEGURIDAD E HIGIENE'}];assert.equal(rank(options,'recursos')[0].value,'RH-001');assert.equal(rank(options,'induccion')[0].value,'RH-001');assert.equal(rank(options,'RH-001')[0].value,'RH-001');assert.equal(rank(options,'segurida')[0].value,'EHS-001');assert.equal(rank(options,'INDUCCION HUMANOS')[0].value,'RH-001');assert.equal(rank(options,'inexistente').length,0);});

test('Población impresa sale de puestos activos, incluyendo vacantes, sin usar el padrón como catálogo',()=>{const ctx=fixture(),fn=sandbox.window.SamaraProgram.printPopulation;ctx.positions.push({id:'vacante',job:'TECNICO VACANTE',department:'PRODUCCIÓN',classification:'I',activeStatus:'Activo'},{id:'baja',job:'PUESTO INACTIVO',activeStatus:'Inactivo'});ctx.courses[0].applicablePositions=['vacante','baja'];assert.equal(fn(ctx,ctx.courses[0]),'TECNICO VACANTE');ctx.courses[0].applicablePositions=['p1','vacante'];assert.equal(fn(ctx,ctx.courses[0]),'TODOS LOS PUESTOS');ctx.courses[0].cmcapOnly=true;assert.equal(fn(ctx,ctx.courses[0]),'SOLO INTEGRANTES DE CMCAP');});
test('Fechas impresas derivadas de los meses respetan el último día real, incluso años bisiestos',()=>{const fn=sandbox.window.SamaraProgram.periodDates;assert.equal(fn({year:2026,months:[4]})[1],'30-Abril-2026');assert.equal(fn({year:2028,months:[1,2]})[1],'29-Febrero-2028');});
test('CSV de pendientes excluye capacitados y conserva nombre, puesto, departamento y revisión',()=>{const ctx=fixture();ctx.attendance=[list('ok'),list('revisar',{estado:'Por validar',asistentes:[{numero:'2',estado:'wa',firmo:true}]})];const rows=sandbox.window.SamaraProgram.pendingRows(ctx,plan);assert.equal(rows.length,2);assert.equal(rows[1][4],'2');assert.equal(rows[1][7],'PROD');assert.equal(rows[1][9],'Asistencia por revisar');assert.ok(sandbox.window.SamaraProgram.csvText([['=FORMULA','COMILLAS " Y, COMA']]).includes("'=FORMULA"));});

test('Formulario y programa comparten las opciones de evidencia del glosario',()=>{const f=sandbox.window.SamaraProgram.courseEvidence;assert.equal(f({competenceEvidence:'Carta acreditación',program:{competence:'Evaluación escrita'}}).competence,'Carta acreditación');assert.equal(f({competenceEvidence:'No aplica',program:{competence:'Evaluación escrita'}}).competence,'No aplica');assert.equal(f({program:{competence:'Evaluación escrita'}}).competence,'Evaluación escrita / virtual');assert.equal(f({}).competence,'No aplica');assert.equal(f({attendanceEvidence:'Documento antiguo'}).attendance,'Listado de asistencia');});

test('Frecuencia por ingreso usa la fecha de ingreso del año del programa, con inicio de contrato como respaldo',()=>{
 const ctx=fixture(),c=ctx.courses[0];
 c.category='Anual'; c.frequency='1era vez ingreso';
 ctx.employees[0].hireDate='01/05/2025';ctx.employees[0].contractStart='2026-01-01';
 ctx.employees[1].hireDate='2026-01-01';
 ctx.employees.push(employee('8',{contractStart:'2026-02-01'}),employee('9',{hireDate:'31/02/2026'}),employee('10',{hireDate:'31/12/2026'}));
 ctx.attendance=[list('anterior')];
 const result=coverage(ctx,plan);
 assert.equal(result.target.map(e=>e.no).sort().join(','),'10,2,8');
 assert.equal(result.missingDates,1);
 assert.equal(result.trained.length,0);
 assert.equal(coverage(ctx,{...plan,year:2025}).target[0].no,'1');
 c.frequency='1 vez anual';
 assert.equal(coverage(ctx,plan).target.length,5);
 assert.equal(coverage(ctx,plan).trained.length,1);
});
test('Integrantes automáticos por curso, año, meses y firma con selección manual opcional',()=>{
 for(const flag of ['cmcapOnly','safetyCommissionOnly','emergencyBrigadesOnly']){
  const ctx=fixture(),c=ctx.courses[0];
  c[flag]=true;c.applicablePositions=[];c.frequency='1 vez anual';ctx.positions=[];
  ctx.employees[1].curp='EJEMPLO';
  ctx.attendance=[list('a'),list('b'),list('rev',{estado:'Por validar',asistentes:[{curp:'ejemplo',firmo:true}]}),
   ...[{fecha:'2025-10-12'},{fecha:'2026-09-01'},{cursoCodigo:'XX'}].map(change=>list('excluida',{...change,asistentes:[{numero:'5',firmo:true,estado:'ok'}]})),
   list('excluidos',{asistentes:[{numero:'3',firmo:true},{numero:'4',firmo:true},{numero:'5',firmo:false}]})];
  const auto=coverage(ctx,{...plan,memberKeys:[]});
  assert.equal(auto.target.map(e=>e.no).join(','),'1,2');
  assert.equal(auto.trained.length,1);assert.equal(auto.review[0].no,'2');
  assert.equal(auto.pending.length,1);assert.equal(auto.unconfigured,false);
  ctx.attendance.push(list('nov',{fecha:'2026-11-01',asistentes:[{numero:'2',firmo:true,estado:'ok'},{numero:'5',firmo:true,estado:'ok'}]}));
  assert.equal(coverage(ctx,plan,10).target.length,2);
  assert.equal(coverage(ctx,plan).trained.length,3);
  assert.equal(coverage(ctx,{...plan,memberKeys:['7']}).pending[0].no,'7');
  ctx.attendance=[];
  assert.equal(coverage(ctx,plan).target.length,0);
 }
});
test('54 listas y alta solo en Inicio de contrato cuentan una persona por curso sin alterar Personal',()=>{
 const ctx=fixture(),course=ctx.courses[0];
 course.frequency='1era vez ingreso';
 ctx.employees[0].contractStart='04/10/2026';
 ctx.employees[0].hireDate=' ';
 ctx.employees[1].contractStart='04/10/2021';
 ctx.employees.push(employee('8'));
 ctx.attendance=Array.from({length:54},(_,i)=>list(String(i)));
 const before=JSON.stringify(ctx.employees);
 const r=coverage(ctx,plan);
 assert.equal(r.lists.length,54);
 assert.equal(r.target.length,1);
 assert.equal(r.trained[0].no,'1');
 assert.equal(r.missingDates,1);
 assert.equal(population(ctx,course,2026).length,1);
 assert.equal(coverage(ctx,plan,0,population(ctx,course)).trained.length,1);
 assert.equal(JSON.stringify(ctx.employees),before);
 course.frequency='1 vez anual';
 assert.equal(coverage(ctx,plan).target.length,3);
});
