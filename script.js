(() => {
  const canvas = document.querySelector('#poster'), ctx = canvas.getContext('2d');
  const $ = id => document.getElementById(id);
  const fields = ['headline','font','font-size','tracking','line-height','rotation','distortion','ink','paper','accent','pattern','texture'];
  const defaults = { headline:'NO QUIET\nPLEASE', font:'Anton', 'font-size':210, tracking:-2, 'line-height':82, rotation:-4, distortion:0, ink:'#111111', paper:'#e9ff36', accent:'#ff5b24', pattern:'plain', texture:'none' };
  const history=[], future=[]; let drawing=false;
  const state = () => Object.fromEntries(fields.map(id=>[id,$(id).type==='range'?Number($(id).value):$(id).value]));
  const validColor = value => /^#[0-9a-f]{6}$/i.test(value);
  function snapshot(){return JSON.stringify(state())}
  function remember(){const s=snapshot();if(history[history.length-1]!==s){history.push(s);if(history.length>60)history.shift();future.length=0}updateHistory()}
  function updateHistory(){$('undo').disabled=history.length<2;$('redo').disabled=!future.length}
  function restore(s){const data=JSON.parse(s);fields.forEach(id=>{if(data[id]!==undefined)$(id).value=data[id]});draw();labels()}
  function labels(){[['font-size','size-value',v=>v],['tracking','tracking-value',v=>v],['line-height','line-value',v=>(v/100).toFixed(2)],['rotation','rotation-value',v=>v+'°'],['distortion','distortion-value',v=>v]].forEach(([a,b,f])=>$(b).value=f($(a).value))}
  function background(){const s=state();ctx.fillStyle=validColor(s.paper)?s.paper:defaults.paper;ctx.fillRect(0,0,canvas.width,canvas.height);ctx.save();ctx.globalAlpha=.35;ctx.fillStyle=validColor(s.accent)?s.accent:defaults.accent;
    if(s.pattern==='stripes'){for(let x=-canvas.height;x<canvas.width;x+=120){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+65,0);ctx.lineTo(x+canvas.height+65,canvas.height);ctx.lineTo(x+canvas.height,canvas.height);ctx.fill()}}
    if(s.pattern==='checker'){for(let y=0;y<canvas.height;y+=120)for(let x=0;x<canvas.width;x+=120)if(((x+y)/120)%2===0)ctx.fillRect(x,y,120,120)}
    if(s.pattern==='burst'){for(let i=0;i<24;i++){ctx.beginPath();ctx.moveTo(540,675);ctx.arc(540,675,900,i*Math.PI/12,(i+.5)*Math.PI/12);ctx.closePath();ctx.fill()}}
    ctx.restore()}
  function draw(){
    if(drawing)return; drawing=true; const s=state(); background();
    const text=String(s.headline).slice(0,42).replace(/[<>]/g,'');const lines=text.split('\n').slice(0,3);
    ctx.save();ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(Number(s.rotation)*Math.PI/180);
    const size=Math.max(50,Math.min(340,Number(s['font-size'])||210)), distortion=Math.min(16,Math.max(0,Number(s.distortion)||0));
    ctx.font=`${size}px "${s.font}"`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=validColor(s.ink)?s.ink:defaults.ink;
    const lineH=size*Math.max(.6,Math.min(1.3,Number(s['line-height'])/100));const startY=-(lines.length-1)*lineH/2;
    lines.forEach((line,i)=>{const chars=[...line];const widths=chars.map(c=>ctx.measureText(c).width+Number(s.tracking));const total=widths.reduce((a,b)=>a+b,0);let x=-total/2;const y=startY+i*lineH;
      chars.forEach((char,j)=>{const skew=(Math.random()-.5)*distortion;ctx.save();ctx.translate(x+widths[j]/2,y+skew);if(distortion)ctx.rotate((Math.random()-.5)*distortion*.009);ctx.fillText(char,0,0);ctx.restore();x+=widths[j]})});
    ctx.restore();
    if(s.texture==='grain'){let seed=721;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};ctx.save();ctx.globalAlpha=.12;for(let i=0;i<11000;i++){ctx.fillStyle=rand()>.5?'#fff':'#000';ctx.fillRect(rand()*canvas.width,rand()*canvas.height,2,2)}ctx.restore()}
    if(s.texture==='halftone'){ctx.save();ctx.fillStyle='rgba(0,0,0,.2)';for(let y=8;y<canvas.height;y+=22)for(let x=8;x<canvas.width;x+=22)ctx.beginPath(),ctx.arc(x,y,2,0,Math.PI*2),ctx.fill();ctx.restore()}
    drawing=false;labels()
  }
  function exportPNG(){canvas.toBlob(blob=>{if(!blob){$('hint').textContent='Export could not be created.';return}const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='typecrime-poster.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)},'image/png')}
  function escapeXml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]))}
  function exportSVG(){
    const s=state(), clean=String(s.headline).slice(0,42).replace(/[<>]/g,'').split('\n').slice(0,3),size=Math.max(50,Math.min(340,Number(s['font-size'])||210)), lh=size*Math.max(.6,Math.min(1.3,Number(s['line-height'])/100)), start=675-(clean.length-1)*lh/2;
    const text=clean.map((line,i)=>`<text x="540" y="${(start+i*lh).toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-family="${escapeXml(s.font)}" font-size="${size}" letter-spacing="${Number(s.tracking)||0}">${escapeXml(line)}</text>`).join('');
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"><rect width="1080" height="1350" fill="${validColor(s.paper)?s.paper:defaults.paper}"/><g transform="rotate(${Number(s.rotation)||0} 540 675)" fill="${validColor(s.ink)?s.ink:defaults.ink}">${text}</g></svg>`;
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));a.download='typecrime-poster.svg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  function setPreset(name){const presets={riot:{headline:'CAUSE\nA SCENE',font:'Archivo Black', 'font-size':238,tracking:-6,rotation:-8,ink:'#e9ff36',paper:'#111111',accent:'#ff5b24',pattern:'stripes',texture:'grain'},night:{headline:'AFTER\nHOURS',font:'Anton','font-size':260,tracking:2,rotation:3,ink:'#ff5b24',paper:'#111111',accent:'#4757ff',pattern:'burst',texture:'halftone'},warning:{headline:'LOOK\nALIVE!',font:'Bebas Neue','font-size':270,tracking:8,rotation:0,ink:'#111111',paper:'#ff5b24',accent:'#e9ff36',pattern:'checker',texture:'none'}};Object.entries(presets[name]).forEach(([k,v])=>$(k).value=v);draw();remember()}
  fields.forEach(id=>{$(id).addEventListener('input',()=>{draw();if($(id).type!=='range')remember()});$(id).addEventListener('change',()=>{draw();remember()})});
  document.querySelectorAll('[data-preset]').forEach(b=>b.addEventListener('click',()=>setPreset(b.dataset.preset)));
  $('randomize').addEventListener('click',()=>{const phrases=['STAY\nWEIRD','NO\nAPOLOGIES','LOUDER\nPLEASE','MAKE\nTROUBLE','BAD\nIDEAS'];$('headline').value=phrases[Math.floor(Math.random()*phrases.length)];$('rotation').value=Math.floor(Math.random()*25-12);$('font-size').value=150+Math.floor(Math.random()*130);$('distortion').value=Math.floor(Math.random()*10);$('pattern').value=['plain','stripes','checker','burst'][Math.floor(Math.random()*4)];draw();remember()});
  $('undo').addEventListener('click',()=>{if(history.length>1){future.push(history.pop());restore(history[history.length-1]);updateHistory()}});
  $('redo').addEventListener('click',()=>{if(future.length){const s=future.pop();history.push(s);restore(s);updateHistory()}});
  $('export-png').addEventListener('click',exportPNG);$('export-svg').addEventListener('click',exportSVG);
  Object.entries(defaults).forEach(([id,v])=>$(id).value=v);draw();remember();
})();
