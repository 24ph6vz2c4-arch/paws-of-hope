frame.addEventListener('load',attach);window.addEventListener('pagehide',()=>cleanup());
fetch('game.html').then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.text()}).then(s=>frame.srcdoc=s).catch(e=>{document.body.textContent='Cannot load game. Open through GitHub Pages or a local HTTP server. '+e.message;});
