import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {demoCheck} from '../js/demo.js';
// Isolate configuration and transport only; exercise the actual API function body.
const original=await readFile(new URL('../js/api.js',import.meta.url),'utf8');
async function api(timeoutMs=90000){
 const source=original.replace("import { API_ENDPOINT, limits } from './config.js';",`const API_ENDPOINT='https://fixture.invalid/check'; const limits={timeoutMs:${timeoutMs}};`).replace("'./demo.js'",JSON.stringify(new URL('../js/demo.js',import.meta.url).href)).replace("'./report.js'",JSON.stringify(new URL('../js/report.js',import.meta.url).href));
 return import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
}
const invoice=new File(['fixture'],'invoice.pdf',{type:'application/pdf'});
const photo=new File(['fixture'],'photo.png',{type:'image/png'});
test('API : multipart exact, pas de credentials, durée navigateur remplace 31 s',async t=>{
 t.mock.method(globalThis,'fetch',async(url,options)=>{
 assert.equal(url.href,'https://fixture.invalid/check');assert.equal(options.method,'POST');assert.equal(options.credentials,'omit');assert.equal(options.redirect,'error');
 assert.equal(options.body.get('invoice').name,'invoice.pdf');assert.equal(options.body.getAll('images[]').length,1);assert.equal(options.body.get('language'),'fr');
 return Response.json(demoCheck());
 });
 const result=await (await api()).runCheck(invoice,[photo],'fr');assert.ok(result.summary.check_time_seconds<31);
});
test('API : erreurs serveur et JSON ne basculent jamais en démo',async t=>{
 const module=await api();
 const mocked=t.mock.method(globalThis,'fetch',async()=>new Response('',{status:501}));
 await assert.rejects(module.runCheck(invoice,[photo],'fr'),/errorNotImplemented/);
 mocked.mock.mockImplementation(async()=>new Response('bad json'));
 await assert.rejects(module.runCheck(invoice,[photo],'fr'),/errorInvalid/);
 mocked.mock.mockImplementation(async()=>{throw new TypeError('Network failed');});
 await assert.rejects(module.runCheck(invoice,[photo],'fr'),/errorAPI/);
});
test('API : délai borné et annulation explicite',async t=>{
 t.mock.method(globalThis,'fetch',async(_,options)=>new Promise((resolve,reject)=>options.signal.addEventListener('abort',()=>reject(new DOMException('aborted','AbortError')))));
 const short=await api(5);await assert.rejects(short.runCheck(invoice,[photo],'fr'),/errorTimeout/);
 const normal=await api();const pending=normal.runCheck(invoice,[photo],'fr');normal.cancelCheck();await assert.rejects(pending,/cancelled/);
});
