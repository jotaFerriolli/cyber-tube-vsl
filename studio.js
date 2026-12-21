'use strict';
const $ = id => document.getElementById(id);
const form = $('settings'), fields = form.elements;
const storage = 'cyber-tube-free:projects:1';
let current = '', dirty = false, mounted, source = '', timer;
for (let i=0; i<24; i++) {
  const path = document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('d', `M-5 ${210+i*4} C140 ${-70+i*5} 410 ${570-i*6} 650 ${58+i*6}`);
  path.setAttribute('opacity',.18+i*.012);
  $('waves').append(path);
}
function valid(value, mp4=false) {
  try {
    const url = new URL(value);
    return url.protocol==='https:' && !url.username && !url.password &&
      (!mp4 || /\.mp4$/i.test(url.pathname));
  } catch { return false; }
}
function read() {
  const cfg = Object.fromEntries(new FormData(form));
  for(const k of Object.keys(cfg)) cfg[k]=cfg[k].trim();
  for(const k of ['smart','autoplay','resume']) cfg[k]=fields[k].checked;
  cfg.seconds=Number(cfg.seconds);
  for(const k of ['title','call','buy']) fields[k].setCustomValidity(cfg[k]?'':'Preencha este campo.');
  fields.url.setCustomValidity(valid(cfg.url,true)?'':'Informe o link HTTPS direto de um arquivo .mp4.');
  fields.checkout.setCustomValidity(!cfg.checkout||valid(cfg.checkout)?'':'Use um endereço HTTPS válido.');
  return cfg;
}
function notify(text) { $('notice').textContent=text; }
function refresh() {
  clearTimeout(timer);
  const cfg=read(), ok=valid(cfg.url,true);
  $('empty').hidden=ok;
  if(!ok) {
    mounted?.video.pause();
    $('player').shadowRoot?.replaceChildren();
    mounted=null;
    $('status').textContent=cfg.url?'Verifique o link':'Aguardando MP4';
    return;
  }
  if(!valid(cfg.checkout)) cfg.checkout='';
  const key=JSON.stringify([cfg.url,cfg.autoplay]);
  if(!mounted || key!==source) {
    source=key;
    $('status').textContent='Carregando…';
    mounted=mountFree($('player'),cfg,true);
    const video=mounted.video;
    video.addEventListener('loadedmetadata',()=>{
      if(mounted?.video===video) $('status').textContent=video.videoWidth+' × '+video.videoHeight;
    });
    video.addEventListener('error',()=>{ if(mounted?.video===video) $('status').textContent='Falha no MP4'; });
  } else mounted.update(cfg);
  $('hint').textContent=cfg.checkout && cfg.seconds>=mounted.video.duration ?
    'A oferta está programada para depois do vídeo. Reduza o tempo.' :
    'A prévia não registra visitas nem abre o checkout.';
}
form.oninput=e=>{
  dirty=true;notify('Alterações ainda não salvas.');
  clearTimeout(timer);
  if(e.target===fields.url)timer=setTimeout(refresh,400);
  else refresh();
};
form.onsubmit=e=>{e.preventDefault();save()};
$('start').onclick=()=>fields.url.focus();
function projects() {
  const data=JSON.parse(localStorage.getItem(storage)||'{}');
  if(!data || typeof data!=='object' || Array.isArray(data)) throw Error();
  return data;
}
function count() {
  try {$('count').textContent=Object.keys(projects()).length}
  catch {notify('Armazenamento local indisponível. Você ainda pode gerar o HTML.')}
}
function save() {
  const cfg=read();
  if(!form.reportValidity())return;
  try {
    const data=projects();
    const id=current || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
    data[id]=cfg;
    localStorage.setItem(storage,JSON.stringify(data));
    current=id;dirty=false;count();notify('VSL salva neste navegador.');
    $('heading').innerHTML='Editar VSL<span>.</span>';
  } catch {notify('Não foi possível salvar. Confira o espaço e as permissões do navegador.')}
}
$('save').onclick=save;
function load(id='',cfg) {
  if(dirty && !confirm('Descartar as alterações que ainda não foram salvas?'))return;
  form.reset();
  if(cfg)for(const field of form.elements){
    if(!field.name)continue;
    if(field.type==='checkbox')field.checked=!!cfg[field.name];
    else field.value=cfg[field.name]??'';
  }
  $('dialog-title').closest('dialog').close();
  current=id;dirty=false;source='';
  $('heading').innerHTML=(id?'Editar':'Criar')+' VSL<span>.</span>';
  $('hint').textContent='A prévia não registra visitas nem abre o checkout.';
  notify('Projetos salvos somente neste navegador.');
  refresh();window.scrollTo(0,0);
}
$('new').onclick=()=>load();
const dialog=document.querySelector('dialog');
$('close').onclick=()=>dialog.close();
function modal(title) {
  $('content').replaceChildren();$('dialog-title').textContent=title;
  if(!dialog.open)dialog.showModal();
}
function add(tag,text,parent=$('content')) {
  const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;
}
function library() {
  modal('Minhas VSLs');
  add('p','Os projetos ficam neste navegador. Limpar os dados do site apaga a biblioteca. Salve uma cópia do HTML antes de mudar de aparelho.');
  let data;
  try {data=projects()} catch {add('p','Biblioteca indisponível neste navegador.');return}
  if(!Object.keys(data).length)add('p','Salve sua primeira VSL para encontrá-la aqui.');
  for(const [id,cfg] of Object.entries(data).reverse()){
    const row=add('div','');row.className='item';
    add('div',cfg.title,row);
    add('button','Editar',row).onclick=()=>load(id,cfg);
    const del=add('button','Excluir',row);del.className='danger';
    del.onclick=()=>{
      if(!confirm('Excluir “'+cfg.title+'” deste navegador?'))return;
      try {
        const fresh=projects();delete fresh[id];localStorage.setItem(storage,JSON.stringify(fresh));
        if(current===id){current='';dirty=true;notify('Cópia local excluída. O formulário continua aberto.')}
        count();library();
      } catch {add('p','Não foi possível excluir o projeto.')}
    };
  }
}
$('library').onclick=library;
$('testOffer').onclick=()=>{
  const cfg=read();
  if(!valid(cfg.checkout)){fields.checkout.setCustomValidity('Preencha o link de compra para testar.');fields.checkout.reportValidity();return}
  refresh();
  if(!mounted){fields.url.reportValidity();return}
  mounted.testOffer();
  $('hint').textContent='Simulação da oferta aos '+cfg.seconds+' s. O link está desativado nesta prévia.';
};
function generate() {
  const cfg=read();
  if(!form.reportValidity())return;
  refresh();
  if(cfg.checkout && cfg.seconds>=mounted.video.duration){
    fields.seconds.setCustomValidity('Escolha um instante antes do fim do vídeo.');
    fields.seconds.reportValidity();fields.seconds.setCustomValidity('');return;
  }
  // Escape HTML delimiters in user strings, including script end tags.
  const json=JSON.stringify(cfg).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
  const code='<div class="cyber-tube-free"></div><script>('+mountFree.toString()+')(document.currentScript.previousElementSibling,'+json+');</script>';
  modal('Publicar sua VSL');
  add('p','Cole o bloco inteiro em um widget HTML do Elementor ou em uma página que aceite JavaScript. Para atualizar a publicação, substitua o bloco antigo.');
  const area=add('textarea',code);area.readOnly=true;area.setAttribute('aria-label','HTML da VSL');
  const copy=add('button','Copiar HTML');copy.className='primary';
  copy.onclick=async()=>{
    try {await navigator.clipboard.writeText(code);copy.textContent='HTML copiado!'}
    catch {area.focus();area.select();copy.textContent='Use Ctrl+C ou Copiar'}
  };
  add('button','Baixar página HTML').onclick=()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob(['<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cyber Tube VSL</title><body style="background:#080808;margin:0 auto;max-width:1080px">'+code+'</body></html>'],{type:'text/html;charset=utf-8'}));
    a.download='cyber-tube-vsl.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  };
  add('p','O link do MP4 ficará público. Confira o som e o checkout na página publicada.');
}
$('generate').onclick=generate;
function demo(ab, placement) {
  modal(ab?'Teste A/B · PRO':'Analytics · PRO');
  add('p','Demonstração com dados simulados. A versão Free não coleta essas métricas.');
  if(ab){
    add('p','Qual abertura leva mais pessoas à oferta? A começa com uma história. B mostra o produto primeiro.');
    $('content').insertAdjacentHTML('beforeend','<table><thead><tr><th>Indicador</th><th>A</th><th>B</th></tr></thead><tbody><tr><td>Sessões</td><td>500</td><td>500</td></tr><tr><td>Plays</td><td>340</td><td>390</td></tr><tr><td>Viram a oferta</td><td>120</td><td>155</td></tr><tr><td>Cliques</td><td>24</td><td>37</td></tr></tbody></table>');
    add('p','B levou 35 pessoas a mais à oferta. Os cliques indicam intenção de compra. Confira as vendas no checkout.');
  } else {
    const data=[100,84,78,74,68,63,58,55,51,49,47,45,43,40,38,35,34,32,31,29,28];
    add('p','Retenção do vídeo · 200 reproduções · Oferta em 3:00');
    $('content').insertAdjacentHTML('beforeend',`<svg viewBox="0 0 340 155" role="img" aria-label="Curva de retenção simulada">
      <path stroke="#303852" d="M20 20H320M20 70H320M20 120H320"/>
      <polyline stroke="#00e5ff" stroke-width="3" fill="none" points="${data.map((n,i)=>(20+i*15)+','+(120-n)).join(' ')}"/>
      <path stroke="#d629f5" stroke-dasharray="4 3" d="M245 20V120"/>
      <path id="needle" stroke="white" d="M0 20V120"/>
      <g fill="#ddd" font-size="11"><text x="20" y="142">0:00</text><text x="245" y="142" text-anchor="middle">Oferta</text><text x="320" y="142" text-anchor="end">4:00</text></g></svg>`);
    const label=add('label','Explorar trecho');
    const range=add('input','',label);range.type='range';range.max=20;range.value=15;
    const out=add('output','');
    range.oninput=()=>{
      const i=Number(range.value),s=i*12;
      $('needle').setAttribute('transform','translate('+(20+i*15)+' 0)');
      out.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' · '+data[i]+'% ('+data[i]*2+' de 200)';
    };
    range.oninput();
  }
  add('p','Conheça o Cyber Tube PRO · R$ 100 à vista, acesso vitalício.');
  const link=add('a','Conhecer a versão PRO ↗');link.className='pro';link.href='https://cybertube-pro.pages.dev/?utm_source=cybertube_free&utm_medium=referral&utm_campaign=upgrade_pro&utm_content='+placement;link.target='_blank';link.rel='noopener';
}
$('analytics').onclick=$('chart').onclick=e=>demo(false,e.currentTarget.id==='analytics'?'analytics_menu':'analytics_card');
$('ab').onclick=$('compare').onclick=e=>demo(true,e.currentTarget.id==='ab'?'ab_menu':'ab_card');
count();
