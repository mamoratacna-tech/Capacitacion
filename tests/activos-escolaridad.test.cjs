const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{test}=require('node:test');
const app=fs.readFileSync('SAMARA/ACTUALIZAR/App.html','utf8');
const scope=vm.createContext({window:{SirceListados:{employeePlant:e=>e.plant||''}}});
for(const [start,end] of [
  ['    function norm(value)', '    function initials('],
  ['    const employeeSirceCatalogs =', '    function fillEmployeeCatalogs('],
  ['    function employeeStatus(', '    function employeeRows('],
  ['    function fieldForHeader(', '    function mergeEmployees(']
]){
  assert.ok(app.indexOf(start)>=0&&app.indexOf(end)>app.indexOf(start));
  vm.runInContext(app.slice(app.indexOf(start),app.indexOf(end)),scope);
}
const person={no:'71',curp:'A'.repeat(18),names:'ANA',paternal:'UNO',company:'SAMARA',position:'VENTAS',department:'VENTAS',studies:'2 · Primaria',proofDocType:'Certificado',institutionType:'1'};
function plan(patch,options={},before=person){
  const result=scope.planEmployeeImport(before?[before]:[],[{no:'71',...patch}],{mode:'active',company:'SAMARA',...options},[],[]);
  assert.equal(result.errors.length,0);
  return result;
}
const trio=e=>[e.studies,e.proofDocType,e.institutionType];
test('preserva el grupo completo con nivel inferior, igual, omitido o desconocido y conserva el resto de los cambios',()=>{
  for(const studies of ['1-Ninguno','Primaria','2','2-Primaria','0','10','Pendiente',undefined]){
    const {next,schoolReview}=plan({studies,proofDocType:0,institutionType:'0',department:'CALIDAD'});
    assert.deepEqual(trio(next[0]),trio(person));
    assert.equal(next[0].department,'CALIDAD');
    assert.equal(schoolReview[0].apply,false);
    assert.ok(schoolReview[0].reason);
  }
});
test('compara claves, etiquetas y valores numéricos. Un aumento puede omitirse sin impedir la reactivación',()=>{
  for(const studies of [3,'3-Secundaria','Secundaria','3 · SECUNDARIA']){
    const patch={studies,proofDocType:0,institutionType:'0'};
    const result=plan(patch);
    assert.deepEqual(trio(result.next[0]),['3','5','3']);
    assert.equal(result.schoolReview[0].apply,true);
    const skip=plan(patch,{skippedSchools:new Set([0])},{...person,activeStatus:'Inactivo'});
    assert.equal(skip.next[0].activeStatus,'Activo');
    assert.deepEqual(trio(skip.next[0]),trio(person));
  }
});
test('si falta un nivel previo verificable o no hay diferencia efectiva, no sobrescribe los datos',()=>{
  const result=plan({studies:'9',proofDocType:'0'},{},{...person,studies:''});
  assert.equal(result.next[0].proofDocType,person.proofDocType);
  assert.equal(result.schoolReview[0].apply,false);
  assert.equal(plan({studies:'2',proofDocType:'2'}).schoolReview.length,0);
});
test('altas con ceros se ven como Ninguna y conservan los códigos requeridos por SIRCE',()=>{
  for(const mode of ['active','general']){
    const result=plan({...person,studies:'3',proofDocType:'0',institutionType:0},{mode},null);
    assert.deepEqual(trio(result.next[0]),['3','5','3']);
    assert.equal(result.schoolReview.length,0);
    assert.match(scope.employeeCatalogLabel('proofDocType',result.next[0].proofDocType),/Ninguna/);
    assert.match(scope.employeeCatalogLabel('institutionType',result.next[0].institutionType),/Ninguna/);
    assert.equal(scope.employeeCatalogCode('proofDocType','5 · Ninguno'),'5');
  }
});
test('reconoce encabezados del padrón y no borra columnas omitidas',()=>{
  const [patch]=scope.rowsToEmployees([['Número','Estudios','Doc. probatorio','Tipo de institución'],['71','4',0,'']],{active:true});
  assert.deepEqual(trio(plan(patch).next[0]),['4','5','1']);
});
