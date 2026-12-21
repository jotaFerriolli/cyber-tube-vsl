// This function is also serialized into the standalone Elementor snippet.
// Keep its dependencies inside the function. Only static markup goes into innerHTML.
function mountFree(host, config, preview = false) {
  const root = host.shadowRoot || host.attachShadow({mode: 'open'});
  root.querySelector('video')?.pause();
  root.innerHTML = `
    <style>
      :host{display:block;width:100%;color-scheme:dark}
      *{box-sizing:border-box} [hidden]{display:none!important}
      .wrap{width:100%;margin:auto;font:500 15px/1.4 system-ui,sans-serif;text-align:center;color:#fff}
      .stage{position:relative;isolation:isolate;background:#05070d;overflow:hidden;border-radius:14px;container-type:inline-size}
      video{width:100%;height:100%;display:block;object-fit:contain;cursor:pointer}
      button,a{font:inherit;color:inherit;cursor:pointer;border:0;text-decoration:none;touch-action:manipulation}
      button:focus-visible,a:focus-visible{outline:3px solid #00e5ff;outline-offset:2px}
      .prompt,.offer{border-radius:11px;background:var(--accent);color:var(--ink);font-weight:750;overflow-wrap:anywhere;padding:14px 22px}
      .prompt{position:absolute;top:48%;left:50%;transform:translate(-50%,-50%);max-width:90%;width:max-content;font-size:clamp(15px,4cqw,24px);box-shadow:0 6px 35px #0006}
      .offer{display:block;margin:12px auto 0;font-size:18px}
      .brand{display:inline-block;font-size:11px;color:#dbe3fa;background:#101522;border-radius:6px;padding:4px 9px;margin-top:6px}
      .row{display:flex;align-items:center;gap:6px;position:absolute;inset:auto 0 0;padding:16px 6px 5px;background:linear-gradient(transparent,#030616ec)}
      .row button{min-height:42px;min-width:40px;padding:5px;background:transparent;font-weight:700;font-size:14px}
      .row button:hover{background:#ffffff20;border-radius:6px}
      .rail{flex:1;height:6px;background:#ffffff40;overflow:hidden;border-radius:10px}
      .bar{height:100%;width:0;background:linear-gradient(90deg,#00e5ff,#7361ff,#d629f5)}
      .notice{position:absolute;inset:0;display:grid;place-content:center;background:#0d1223;padding:16px}
      .stage:fullscreen,.stage.full{width:100%;height:100%;border-radius:0}
      .stage.full{position:fixed;inset:0;z-index:2147483647;background:black}
      @container(max-height:170px){.row{padding-top:2px}}
    </style>
    <div class="wrap">
      <div class="stage">
        <video playsinline preload="metadata" disablepictureinpicture></video>
        <button type="button" class="prompt"></button>
        <div class="row">
          <button type="button" class="play" aria-label="Reproduzir">▶</button>
          <button type="button" class="audio">Som</button>
          <div class="rail" aria-hidden="true"><div class="bar"></div></div>
          <button type="button" class="expand" aria-label="Tela cheia">⛶</button>
        </div>
        <div class="notice" role="status" hidden></div>
      </div>
      <a class="offer" target="_blank" rel="noopener" hidden></a>
      <a class="brand" href="https://cybertube-pro.pages.dev/?utm_source=cybertube_free&amp;utm_medium=referral&amp;utm_campaign=upgrade_pro&amp;utm_content=${preview?'player_preview':'player_embed'}" target="_blank" rel="noopener">⚡ Powered by Cyber Tube VSL</a>
    </div>`;
  const get = s => root.querySelector(s);
  const v = get('video'), stage = get('.stage'), prompt = get('.prompt');
  const play = get('.play'), sound = get('.audio'), offer = get('.offer');
  let cfg, started = false, resume = 0, lastSave = -1, pending = false, testing = false;
  const storageKey = 'ctv-free:resume:' + config.url;
  if (!preview && config.resume) {
    try { resume = Math.max(0,Number(localStorage.getItem(storageKey)) || 0); } catch {}
  }
  function update(next) {
    if (!root.contains(v)) return;
    if (cfg !== next) testing=false;
    cfg = next;
    const vertical = cfg.ratio === 'vertical' || (cfg.ratio === 'auto' && v.videoHeight > v.videoWidth);
    stage.style.aspectRatio = vertical ? '9 / 16' : '16 / 9';
    get('.wrap').style.maxWidth = vertical ? '460px' : '100%';
    const rgb = cfg.color.slice(1).match(/../g).map(n => parseInt(n,16)/255)
      .map(x => x <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4);
    const wrap = get('.wrap').style;
    wrap.setProperty('--accent', cfg.color);
    wrap.setProperty('--ink', rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722 > .179 ? '#000' : '#fff');
    v.setAttribute('aria-label',cfg.title);
    offer.textContent = cfg.buy;
    if (!preview && cfg.checkout) offer.href = cfg.checkout;
    else offer.removeAttribute('href');
    render();
  }
  function render() {
    if (!root.contains(v)) return;
    const active = started && !v.paused;
    play.textContent = active ? 'Ⅱ' : '▶';
    play.setAttribute('aria-label',active ? 'Pausar' : 'Reproduzir');
    sound.textContent = v.muted ? 'Ativar som' : 'Silenciar';
    sound.hidden = !started;
    prompt.hidden = active || pending;
    prompt.textContent = '▶ ' + (v.ended ? 'Assistir novamente' : started ? 'Continuar' :
      resume > 0 ? 'Continuar de ' + Math.floor(resume/60)+':'+String(Math.floor(resume%60)).padStart(2,'0') : cfg.call);
    const x = started && v.duration ? Math.min(1,v.currentTime/v.duration) : 0;
    get('.bar').style.width = (cfg.smart ? 1-(1-x)**2 : x)*100+'%';
    offer.hidden = !cfg.checkout || (!testing && (!started || v.currentTime < cfg.seconds));
  }
  function remember(time) {
    if (preview || !cfg.resume || !started) return;
    try {
      if (time < 1 || time >= v.duration-1) localStorage.removeItem(storageKey);
      else localStorage.setItem(storageKey,String(Math.floor(time)));
    } catch {}
  }
  function toggle() {
    if (pending) return;
    testing=false;
    if (started && !v.paused) { v.pause(); return; }
    if (!started || v.ended) {
      if (v.readyState) v.currentTime = !started && resume < v.duration-1 ? resume : 0;
      v.loop = false;
      v.muted = false;
    }
    pending = true;
    render();
    v.play().then(() => { started = true; resume = 0; })
      .catch(() => { if (!started) v.pause(); })
      .finally(() => { pending = false; render(); });
  }
  v.onclick = prompt.onclick = play.onclick = toggle;
  sound.onclick = () => { v.muted = !v.muted; render(); };
  const expand = get('.expand');
  expand.onclick = async () => {
    if (root.fullscreenElement || document.fullscreenElement === host) {
      await document.exitFullscreen(); return;
    }
    if (!stage.classList.contains('full')) {
      try { await stage.requestFullscreen(); return; } catch {}
    }
    stage.classList.toggle('full');
    expand.setAttribute('aria-label',stage.classList.contains('full') ? 'Sair da tela cheia' : 'Tela cheia');
  };
  stage.onfullscreenchange = () => expand.setAttribute('aria-label',root.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia');
  v.onloadedmetadata = () => {
    if (resume >= v.duration-1) resume = 0;
    if (pending && resume) v.currentTime = resume;
    update(cfg);
  };
  v.ontimeupdate = () => {
    if (started && Math.floor(v.currentTime) !== lastSave) {
      lastSave = Math.floor(v.currentTime);
      remember(v.currentTime);
    }
    render();
  };
  v.onpause = () => { remember(v.currentTime); render(); };
  v.onended = () => { remember(0); render(); };
  v.onvolumechange = render;
  v.onerror = () => {
    if (!root.contains(v)) return;
    get('.notice').hidden = false;
    get('.notice').textContent = 'O vídeo não carregou. Verifique a conexão, o formato e o acesso público ao MP4.';
  };
  update(config);
  v.muted = true;
  v.loop = config.autoplay;
  v.src = config.url;
  if (config.autoplay) v.play().catch(() => {});
  return {update, video:v, testOffer(){
    if (!preview) return;
    testing=true;
    v.pause();
    render();
    offer.scrollIntoView({block:'center'});
  }};
}
