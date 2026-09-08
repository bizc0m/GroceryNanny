import test from 'node:test';
import assert from 'node:assert/strict';
import {demoCheck} from '../js/demo.js';
import {validateReport,lineClaim,buildClaim} from '../js/report.js';
import {i18n,languages,translate,initialLanguage} from '../js/i18n.js';
import worker from '../worker/src/index.js';

test('46 articles, 16 références, 2,17 confirmés : cohérence indépendante',()=>{
 const report=validateReport(demoCheck());
 assert.equal(report.products.reduce((sum,p)=>sum+p.expected,0),46);
 assert.equal(report.products.filter(p=>p.status==='ok').length,14);
 assert.equal(report.products.reduce((sum,p)=>sum+lineClaim(p),0),2.17);
 assert.equal(report.summary.manual_time_seconds,460);
 assert.equal(report.summary.manual_time_seconds-report.summary.check_time_seconds,429);
 assert.equal(report.products.filter(p=>p.status==='uncertain').length,1);
});
test('refuse montants, comptages, statuts et confiances incohérents',()=>{
 for(const mutate of [r=>r.summary.confirmed_claim=200,r=>r.summary.commercial_items=45,r=>r.products[0].detected=null,r=>r.products[0].confidence=1.1,r=>r.products[2].detected=4,r=>r.summary.potential_claim=1,r=>r.summary.manual_time_seconds=1,r=>r.products[0].name='',r=>r.products[0].unit_price=-1]){
 const report=demoCheck();mutate(report);assert.throws(()=>validateReport(report),/errorInvalid/);
 }
});
test('mauvais produit remboursé, surplus et incertain jamais confirmés',()=>{
 assert.equal(lineClaim({status:'wrong',expected:2,detected:2,unit_price:1.39}),2.78);
 for(const status of ['uncertain','surplus','ok'])assert.equal(lineClaim({status,expected:2,detected:0,unit_price:2}),0);
});
test('réclamation traduit et exclut incertain',()=>{
 const claim=buildClaim(demoCheck(),(key,values)=>translate('fr',key,values),value=>value.toFixed(2)+' EUR');
 assert.match(claim,/Haribo Miami Pik/); assert.match(claim,/2.17 EUR/);
 assert.doesNotMatch(claim,/Fromage râpé/);assert.doesNotMatch(claim,/\{\w+\}/);
 assert.ok(claim.includes('\n'));
});
test('neuf langues complètes, paramètres identiques et préférence persistée',()=>{
 const keys=Object.keys(i18n.fr);
 for(const language of languages)for(const key of keys){
 assert.ok(i18n[language][key],`${language}.${key}`);
 assert.deepEqual([...i18n[language][key].matchAll(/\{\w+\}/g)].map(x=>x[0]).sort(),[...i18n.fr[key].matchAll(/\{\w+\}/g)].map(x=>x[0]).sort());
 }
 assert.equal(initialLanguage({getItem:()=>null},'ja-JP'),'ja');
 assert.equal(initialLanguage({getItem:()=> 'de'},'fr-FR'),'de');
 assert.equal(initialLanguage({getItem:()=>{throw Error();}},'ko-KR'),'ko');
 assert.equal(initialLanguage({getItem:()=>null},'xx'),'en');
});
const origin='https://bizc0m.github.io';
const env={ALLOWED_ORIGIN:origin};
function request(form,headers={}){return new Request('https://test.example/check',{method:'POST',body:form,headers:{Origin:origin,...headers}});}
function form(){const data=new FormData();data.append('invoice',new Blob(['%PDF-1.4 test'],{type:'application/pdf'}),'test.pdf');data.append('images[]',new Blob(['test'],{type:'image/png'}),'test.png');data.append('language','fr');return data;}
test('Worker : requête valide = 501 explicite, aucune IA simulée',async()=>{
 const response=await worker.fetch(request(form()),env); assert.equal(response.status,501);
 assert.equal(response.headers.get('Access-Control-Allow-Origin'),origin);
 assert.equal((await response.json()).error,'vision_not_implemented');
});
test('Worker : CORS, méthode, fichiers invalides et préflight',async()=>{
 assert.equal((await worker.fetch(request(form(),{Origin:'https://other.example'}),env)).status,403);
 assert.equal((await worker.fetch(new Request('https://test.example/check',{headers:{Origin:origin}}),env)).status,405);
 const invalid=form();invalid.set('invoice','not a file');assert.equal((await worker.fetch(request(invalid),env)).status,400);
 assert.equal((await worker.fetch(new Request('https://test.example/check',{method:'OPTIONS',headers:{Origin:origin}}),env)).status,204);
});
