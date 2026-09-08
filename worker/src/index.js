// V1 preparation only: fail explicitly until a real Vision adapter is implemented.
const LANGUAGES = new Set(['fr','en','de','it','es','pt','nl','ko','ja']);
const MAX_TOTAL = 20 * 1024 * 1024;
const MAX_FILE = 10 * 1024 * 1024;
const image = value => /^image\/(jpeg|png|webp|gif|heic|heif|avif|bmp|tiff)$/i.test(value);
export default {
  async fetch(request, env) {
    const origin=request.headers.get('Origin');
    const allowed=(env.ALLOWED_ORIGIN || '').split(',').map(value=>value.trim()).filter(Boolean);
    const permitted=origin && allowed.includes(origin);
    const headers={'Content-Type':'application/json;charset=utf-8','Cache-Control':'no-store','Vary':'Origin'};
    if(permitted)headers['Access-Control-Allow-Origin']=origin;
    const json=(status,error)=>new Response(JSON.stringify({error}),{status,headers});
    if(new URL(request.url).pathname!=='/check')return json(404,'not_found');
    if(!permitted)return json(403,'origin_not_allowed');
    if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...headers,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'600'}});
    if(request.method!=='POST')return json(405,'method_not_allowed');
    if(!request.headers.get('Content-Type')?.startsWith('multipart/form-data'))return json(415,'multipart_required');
    if(Number(request.headers.get('Content-Length'))>MAX_TOTAL+1024*1024)return json(413,'payload_too_large');
    let form;
    try{form=await request.formData();}catch{return json(400,'invalid_form');}
    const invoice=form.get('invoice');const images=form.getAll('images[]');const language=form.get('language');
    const file=value=>value && typeof value!=='string' && typeof value.arrayBuffer==='function' && value.size>0 && value.size<=MAX_FILE;
    if(form.getAll('invoice').length!==1||!file(invoice)||!(invoice.type==='application/pdf'||image(invoice.type))||!LANGUAGES.has(language)||!images.length||images.length>12||images.some(value=>!file(value)||!image(value.type)))return json(400,'invalid_files_or_language');
    if(invoice.size+images.reduce((sum,value)=>sum+value.size,0)>MAX_TOTAL)return json(413,'payload_too_large');
    // Future adapter consumes env.AI_PROVIDER, env.AI_API_KEY and env.AI_MODEL.
    // Do not silently return a demo result for user files.
    return json(501,'vision_not_implemented');
  }
};
