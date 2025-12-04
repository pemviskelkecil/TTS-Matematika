// levels.js - otomatis 30 level, deterministic
(function(){
  function lcg(seed){ let s = seed>>>0; return function(){ s=(s*1664525+1013904223)>>>0; return s/0x100000000; } }
  const rand = lcg(20251204);

  function pickPositions(count){
    const all = Array.from({length:25}, (_,i)=>i);
    const out=[];
    while(out.length<count && all.length){
      const idx = Math.floor(rand()*all.length);
      out.push(all.splice(idx,1)[0]);
    }
    return out;
  }

  function add(min,max){ const a=Math.floor(rand()*(max-min+1))+min; const b=Math.floor(rand()*(max-min+1))+min; return {q:`${a} + ${b}`, answer: a+b}; }
  function sub(min,max){ let a=Math.floor(rand()*(max-min+1))+min; let b=Math.floor(rand()*(max-min+1))+min; if(a<b) [a,b]=[b,a]; return {q:`${a} - ${b}`, answer: a-b}; }
  function mul(maxFactor){
    const a = Math.floor(rand()*(maxFactor-1))+1;
    const b = Math.floor(rand()*(maxFactor-1))+1;
    const prod = a*b;
    if(prod>=100) return mul(Math.min(maxFactor,10));
    return {q:`${a} × ${b}`, answer: prod};
  }
  function div(maxQuotient){
    const quotient = Math.floor(rand()*(Math.max(2, maxQuotient-1)))+1;
    const divisor = Math.floor(rand()*9)+2;
    const dividend = divisor*quotient;
    return {q:`${dividend} ÷ ${divisor}`, answer: quotient};
  }

  function genFor(L){
    if(L<=5) return ()=> (rand()<0.5? add(0,20): sub(0,20));
    if(L<=10) return ()=> (rand()<0.5? add(5,60): sub(5,60));
    if(L<=15) return ()=> {const r=rand(); if(r<0.45) return mul(12); if(r<0.75) return add(5,80); return sub(5,80);};
    if(L<=20) return ()=> {const r=rand(); if(r<0.55) return mul(12); if(r<0.85) return div(12); return add(10,90);};
    if(L<=25) return ()=> {const r=rand(); if(r<0.45) return mul(12); if(r<0.8) return div(12); if(r<0.9) return add(10,90); return sub(10,90);};
    return ()=> {const r=rand(); if(r<0.3) return mul(12); if(r<0.55) return div(12); if(r<0.8) return add(0,120); return sub(0,120);};
  }

  function cntFor(L){ if(L<=6) return 8; if(L<=12) return 9; if(L<=18) return 10; if(L<=24) return 11; return 12; }

  const TOTAL=30;
  const out=[];
  for(let L=1; L<=TOTAL; L++){
    const count = cntFor(L);
    const pos = pickPositions(count);
    const gen = genFor(L);
    const questions = {};
    for(let i=0;i<pos.length;i++){
      const idx = pos[i];
      const qq = gen();
      questions[idx] = { number: i+1, q: qq.q, answer: qq.answer };
    }
    out.push({ questions });
  }

  window.levels = out;
})();
