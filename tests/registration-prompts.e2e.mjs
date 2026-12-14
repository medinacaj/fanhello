import assert from 'node:assert/strict';
const origin=process.env.FANHELLO_TEST_ORIGIN;
const mode=process.env.FANHELLO_TEST_REGISTRATION_MODE;
assert.ok(origin && ['closed','open','unavailable'].includes(mode));
const open=mode==='open';
async function html(path){const r=await fetch(origin+path);assert.equal(r.status,200,path);return r.text();}
const [directory,community,home]=await Promise.all(['/creadores','/comunidad','/'].map(html));
for(const page of [directory,community]){
 const header=page.match(/<nav aria-label="Acceso a FanHello"[\s\S]*?<\/nav>/)?.[0]??page.match(/<nav class="header-actions" aria-label="Acceso a FanHello">[\s\S]*?<\/nav>/)?.[0];
 const rail=page.match(/<aside class="social-rail">[\s\S]*?<\/aside>/)?.[0];
 assert.ok(header && rail,'shared navigation');
 assert.equal(header.includes('href="/registro"'),open,'header registration gate');
 assert.equal(rail.includes('href="/registro"'),open,'navigation registration gate');
 assert.ok(header.includes('href="/ingresar"'),'login remains in the header');
}
const section=community.match(/<section><h2>Participa en la comunidad<\/h2>[\s\S]*?<\/section>/)?.[0];
assert.ok(section,'community participation section');
assert.equal(section.includes('href="/registro"'),open,'community registration gate');
assert.equal(section.includes('href="/creadores"'),!open,'closed community fallback');
assert.ok(section.includes('href="/ingresar"'),'login remains in Community');
const welcome=home.match(/<div class="welcome-links">[\s\S]*?<\/div>/)?.[0];
const creatorCard=home.match(/<section class="social-card creator-card">[\s\S]*?<\/section>/)?.[0];
assert.ok(welcome && creatorCard,'home discovery sections');
assert.equal(welcome.includes('href="/registro"'),open,'home hero registration gate');
assert.equal(creatorCard.includes('href="/registro?tipo=creador"'),open,'home creator registration gate');
assert.equal(welcome.includes('href="/explorar"'),!open,'home hero public fallback');
assert.equal(creatorCard.includes('href="/creadores"'),!open,'home creator public fallback');
assert.ok(welcome.includes('href="/creadores"'),'home hero keeps creator directory');
if(mode==='closed'){
 const login=await html('/ingresar');
 const main=login.match(/<main id="main"[^>]*>[\s\S]*?<\/main>/)?.[0];
 assert.ok(main?.includes('El acceso a cuentas todavía no está habilitado.'),'closed login message remains');
 assert.ok(main.includes('href="/explorar"'),'closed login retains public discovery');
 assert.ok(!main.includes('href="/registro"'),'closed login must not advertise account creation');
}
if(mode==='open'){
 const login=await html('/ingresar');
 assert.ok(login.includes('Crear cuenta'),'open login retains account creation');
}
if(mode!=='unavailable'){
 const registration=await html('/registro');
 assert.equal(registration.includes('El registro aún no está habilitado.'),!open,'direct registration route');
}
console.log('Registration prompts:',mode,'passed');
