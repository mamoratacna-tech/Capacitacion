const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const sandbox={window:{}};for(const file of ['Programa','Resumen']){const source=fs.readFileSync('SAMARA/ACTUALIZAR/'+file+'.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];vm.runInNewContext(source,sandbox);}const D=sandbox.window.SamaraDashboard,P=sandbox.window.SamaraProgram;
function fixture(){const employees=Array.from({length:5},(_,i)=>({no:String(i+1),curp:String(i+1).repeat(18),names:'PERSONA '+(i+1),position:'OPERADOR',department:'PRODUCCIÓN',classification:'D',company:i===3?'TACNA':'SAMARA',activeStatus:i===4?'Inactivo':'Activo'}));const courses=['C1','C2'].map(code=>({code,name:'CURSO '+code,applicablePositions:['p']}));const list=(id,code,date,numbers,extra={})=>({id,cursoCodigo:code,fecha:date,estado:'Validada',sirceDatos:{claveCurso:id},asistentes:numbers.map(numero=>({numero,estado:'ok',firmo:true})),...extra});return {employees,courses,positions:[{id:'p',job:'OPERADOR',department:'PRODUCCIÓN',classification:'D'}],departments:[],plans:[{id:'a',year:2026,courseCode:'C1',months:[1,2]},{id:'b',year:2026,courseCode:'C2',months:[10,11]}],attendance:[list('a','C1','2026-01-10',['1']),list('dup','C1','2026-02-10',['1']),list('b','C2','2026-10-15',['1','2']),list('futuro','C2','2026-11-15',['3']),list('otraempresa','C2','2026-10-15',['4'],{estado:'Borrador'}),list('rev','C2','2026-10-16',['5'],{estado:'Por validar',sirceDatos:{claveCurso:''}})],authorizedCourseCodes:['C1'],certifiedInstructorIds:['i','i'],cmcap:[{startDate:'2026-01-01',endDate:'2026-10-25'},{startDate:'2026-01-01',endDate:'2026-09-30'},{startDate:'2026-11-01',endDate:'2026-12-31'},{startDate:'2026-04-31',endDate:'2026-12-31'}],legal:[{name:'REPRESENTANTE REGISTRADO'}]};}
const sel={year:2026,month:10,today:'2026-10-21'};
test('avance anual ponderado usa personas-curso, deduplica asistencias y excluye bajas y personal ajeno a SAMARA',()=>{const d=D.compute(fixture(),sel,P.coverage);assert.equal(d.workforce.length,3);assert.equal(d.required,6);assert.equal(d.trained,3);assert.equal(d.percent,50);assert.equal(d.plans.length,2);assert.equal(d.overdue.length,1);assert.equal(d.inPeriod.length,1);assert.equal(d.pending,2);});
test('mes filtra listas, excluye evidencia futura y conserva avance acumulado de meses del mismo periodo',()=>{const f=fixture(),d=D.compute(f,sel,P.coverage);assert.equal(d.review.length,1);assert.equal(d.lists.length,2);assert.equal(d.missingKeys.length,1);assert.equal(d.validated.length,1);const january=D.compute(f,{...sel,month:1},P.coverage);assert.equal(january.trained,1);assert.equal(january.required,6);assert.equal(january.overdue.length,0);assert.equal(january.cutoff,'2026-01-31');assert.equal(d.plans.find(p=>p.plan.courseCode==='C1').trained.length,1);});
test('sin población o datos no inventa porcentaje ni cumplimiento',()=>{const f=fixture();f.plans=[];const d=D.compute(f,sel,P.coverage);assert.equal(d.percent,null);assert.equal(d.required,0);f.plans=[{id:'vacio',year:2026,courseCode:'C1',months:[10]}];f.courses[0].applicablePositions=[];const noPopulation=D.compute(f,sel,P.coverage);assert.equal(noPopulation.percent,null);assert.equal(noPopulation.unconfigured.length,1);assert.equal(noPopulation.plans[0].complete,false);});
test('CMCAP distingue vigente, por vencer, vencido, futuro y fechas inválidas, sin inventar vigencia legal',()=>{const d=D.compute(fixture(),sel,P.coverage);assert.equal(d.committee.current,1);assert.equal(d.committee.expiring,1);assert.equal(d.committee.expired,1);assert.equal(d.committee.future,1);assert.equal(d.committee.review,1);assert.equal(d.legalRegistered,true);assert.equal(d.unassigned.length,1);assert.equal(d.certified,1);});
test('SIRCE separa falta de clave de datos por corregir y deduplica empleados afectados',()=>{const d=D.compute(fixture(),sel,P.coverage,list=>({issues:list.id==='b'?['Falta la CLAVE CURSO asignada por SIRCE a este listado.','Asistente: documento probatorio.']:['Falta la CLAVE CURSO asignada por SIRCE a este listado.'],personIssues:[{no:'1',fields:['proofDocType']},{no:'4',fields:['institutionType']}]}));assert.equal(d.incomplete.length,1);assert.equal(d.personIssues.length,1);assert.equal(d.personIssues[0].no,'1');});
test('programaciones duplicadas se consolidan por curso/año y no inflan el porcentaje',()=>{const f=fixture();f.plans.push({...f.plans[0],id:'duplicada',months:[1]});const d=D.compute(f,sel,P.coverage);assert.equal(d.duplicates,1);assert.equal(d.required,6);assert.equal(d.trained,3);assert.equal(d.percent,50);});
test('consulta de Resumen conserva referencias de cálculo y no otorga edición ni acceso a otros módulos',()=>{const server=require('./helpers/auth-server.cjs')(),user={role:'coordinator',permissions:{dashboard:'view'}};const state={'samara.courseProgram.v1':[],'samara.employees.v2':[],'samara.attendance.v1':[]};assert.equal(Object.keys(server.context.authFilterState_({state,revision:1},user).state).length,3);assert.equal(server.context.authCan_(user,'program',false),false);assert.equal(server.context.authCan_(user,'people',true),false);});

test('el resumen usa el departamento del curso, agrupa abreviaturas anteriores y respeta el mes',()=>{
 const f=fixture();
 f.courses[0].department='SH';
 f.courses[1].department='EHS';
 const catalog=[{abbreviation:'EHS',name:'Seguridad e Higiene',aliases:['SH']}];
 f.plans.push({...f.plans[1],id:'dup'});
 const d=D.compute(f,sel,P.coverage);
 const month=D.summarizeDepartments(d.plans.filter(p=>p.inPeriod),catalog);
 assert.equal(month.total.count,1);
 assert.equal(month.total.trained,2);
 assert.equal(month.total.required,3);
 const annual=D.summarizeDepartments(d.plans,catalog);
 assert.equal(annual.groups.length,1);
 assert.equal(annual.groups[0].label,'EHS · Seguridad e Higiene');
 assert.equal(annual.groups[0].rows.length,2);
 assert.equal(annual.groups[0].required,d.required);
 assert.equal(annual.groups[0].trained,d.trained);
});
test('el total suma personas por curso, admite cursos sin población y usa el prefijo en registros antiguos',()=>{
 const row=(courseCode,department,required,trained)=>({course:{department},plan:{courseCode},target:Array(required),trained:Array(trained)});
 const result=D.summarizeDepartments([row('RH-01','EHS',1,1),row('RH-02','',9,2),row('XX-01','XX',0,0)]);
 assert.equal(result.groups.length,3);
 assert.equal(result.groups.find(g=>g.label==='RH').required,9);
 assert.equal(result.groups.find(g=>g.label==='XX').required,0);
 assert.equal(result.total.required,10);
 assert.equal(result.total.trained,3);
 assert.equal(D.summarizeDepartments([]).total.count,0);
});
