const $ = v => document.querySelector(v);

const shower = $('#shower'), brush = $('#brushing'), bottles = $('#bottles'), garden = $('#garden');
const showerVal = $('#showerVal'), brushVal = $('#brushVal'), bottlesVal = $('#bottlesVal'), gardenVal = $('#gardenVal');
const revealBtn = $('#revealBtn'), tipsBtn = $('#tipsBtn'), resultPanel = $('#resultPanel');
const estLitersEl = $('#estLiters'), scoreEl = $('#score'), tankPercent = $('#tankPercent'), resultText = $('#resultText');
const personalTips = $('#personalTips'), tankSvg = $('#tankSvg'), waves = $('#waves'), wavePath = $('#wavePath');
const resetBtn = $('#resetBtn'), shareBtn = $('#shareBtn');
const change = $('#click')
console.log(change)
function syncOutputs(){
  showerVal.value = shower.value;
  brushVal.value = brush.value;
  bottlesVal.value = bottles.value;
  gardenVal.value = garden.value;
}
[shower, brush, bottles, garden].forEach(i => i.addEventListener('input', syncOutputs));
syncOutputs();

function estimateLiters({s, b, bo, g}){
  const showerL = s * 9;
  const brushL = b * 1.5;
  const bottlesL = bo * 0.5;
  const gardenL = g * 10;
  const total = Math.round(showerL + brushL + bottlesL + gardenL);
  return Math.max(total, 0);
}

function computeScore(liters){
  if(liters <= 50) return 92;
  if(liters <= 100) return 76;
  if(liters <= 200) return 48;
  return 22;
}

let currentPercent = 0;
function setTank(percent){
  percent = Math.max(0, Math.min(100, Math.round(percent)));
  tankPercent.textContent = percent + '%';
  const svgH = 240; 
  const translateY = (1 - percent/100) * svgH;
  waves.setAttribute('transform', `translate(0, ${30 + translateY})`);
  currentPercent = percent;
  tankPercent.style.transform = 'scale(1.06)';
  setTimeout(()=> tankPercent.style.transform = '', 300);
}


function updateWavePath(){
  // simple large sine-like curve
  const W = 220;
  const H = 60;
  const d = [
    `M -10 ${H/2}`,
    `Q ${W*0.12} ${H*1.1} ${W*0.3} ${H/1.2}`,
    `T ${W*0.6} ${H*0.9}`,
    `T ${W*0.9} ${H/1.1}`,
    `L ${W+20} ${H+60}`,
    `L -20 ${H+60} Z`
  ].join(' ');
  wavePath.setAttribute('d', d);
}
updateWavePath();
window.addEventListener('resize', updateWavePath);

function reveal(){
  const data = {
    s: Number(shower.value),
    b: Number(brush.value),
    bo: Number(bottles.value),
    g: Number(garden.value)
  };
  const liters = estimateLiters(data);
  const score = computeScore(liters);
  estLitersEl.textContent = liters;
  scoreEl.textContent = score;


  const percent = Math.min(100, Math.round((liters / 300) * 100));

  const start = currentPercent;
  const diff = percent - start;
  const duration = 700;
  const t0 = performance.now();
  function anim(t){
    const p = Math.min(1, (t - t0)/duration);
    const eased = 1 - Math.pow(1-p,3);
    setTank(start + diff * eased);
    if(p < 1) requestAnimationFrame(anim);
    else showResultText(liters, score);
  }
  requestAnimationFrame(anim);

  resultPanel.classList.add('show');
  resultPanel.setAttribute('aria-hidden', 'false');
}

function showResultText(liters, score){

  let msg = '';
  if(score >= 80){
    msg = `Amazing — you use about ${liters} L/day. You're saving water better than most! Keep sharing tips.`;
  } else if(score >= 50){
    msg = `Good — about ${liters} L/day. A few small changes will make a big difference.`;
  } else {
    msg = `Warning — about ${liters} L/day. Try these actions to cut water use quickly.`;
  }
  resultText.textContent = msg;


  const tips = [];
  if(Number(shower.value) > 10) tips.push('Shorten showers — 1–2 minutes less saves a lot.');
  if(Number(brush.value) > 1) tips.push('Turn the tap off while brushing your teeth.');
  if(Number(bottles.value) >= 2) tips.push('Use a reusable bottle instead of single-use plastic.');
  if(Number(garden.value) > 15) tips.push('Water plants early morning or evening to reduce evaporation.');
  if(tips.length === 0) tips.push('Share what you do with friends — teaching helps spread the habit!');


  personalTips.innerHTML = '';
  tips.forEach(t => {
    const li = document.createElement('li');
    li.textContent = t;
    personalTips.appendChild(li);
  });


  if(score >= 80) microConfetti();
}


function microConfetti(){
  const n = 18;
  for(let i=0;i<n;i++){
    const p = document.createElement('div');
    p.className = 'confetti';
    document.body.appendChild(p);
    const left = window.innerWidth/2 + (Math.random()*160-80);
    p.style.left = left + 'px';
    p.style.background = ['#00ffd7','#00bfff','#fff','#00ff88'][i%4];
    p.style.transform = `translateY(0) rotate(${Math.random()*360}deg)`;
    setTimeout(()=> {
      p.style.top = (window.scrollY + 20 + Math.random()*200) + 'px';
      p.style.transform = `translateY(400px) rotate(${Math.random()*720}deg)`;
      p.style.opacity = '0';
    },20);
    setTimeout(()=> p.remove(), 1200);
  }
}
function resetAll(){
  shower.value = 8; brush.value = 2; bottles.value = 1; garden.value = 10;
  syncOutputs(); estLitersEl.textContent='--'; scoreEl.textContent='--';
  setTank(0); resultPanel.classList.remove('show'); resultPanel.setAttribute('aria-hidden','true');
  personalTips.innerHTML = '';
  resultText.textContent = '';
  localStorage.removeItem('aquasmart-pro');
}
function saveResult(){
  const payload = {
    s: shower.value, b: brush.value, bo: bottles.value, g: garden.value,
    liters: estLitersEl.textContent, score: scoreEl.textContent, at: Date.now()
  };
  localStorage.setItem('aquasmart-pro', JSON.stringify(payload));
  shareBtn.textContent = 'Saved ✓';
  setTimeout(()=> shareBtn.textContent = 'Save Result', 1200);
}

const css = `.confetti{position:fixed;top:40px;width:10px;height:10px;border-radius:2px;z-index:9999;opacity:1;transition:all 1.1s cubic-bezier(.2,.9,.2,1)}`;
const s = document.createElement('style'); s.innerHTML = css; document.head.appendChild(s);


revealBtn.addEventListener('click', reveal);
tipsBtn.addEventListener('click', ()=> {
  resultPanel.classList.add('show'); resultPanel.setAttribute('aria-hidden','false');
  resultText.textContent = 'Quick tips: Fix leaks first, reuse water for plants, teach your family.';
  personalTips.innerHTML = '<li>Check taps monthly</li><li>Use reusable bottles</li><li>Time showers</li>';
});
resetBtn.addEventListener('click', resetAll);
shareBtn.addEventListener('click', saveResult);


setTank(0);

const themeBtn = document.getElementById("click");


if (localStorage.getItem("theme") === "light") {
  document.body.classList.add("light");
  themeBtn.textContent = "Dark Theme";
}

themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("light");

  if (document.body.classList.contains("light")) {
    themeBtn.textContent = "Dark Theme";
    localStorage.setItem("theme", "light");
  } else {
    themeBtn.textContent = "Light Theme";
    localStorage.setItem("theme", "dark");
  }
});
