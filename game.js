// game.js - versi diperbaiki supaya cocok dengan index.html + levels.js

document.addEventListener("DOMContentLoaded", ()=>{
  // Screens
  const homeScreen = document.getElementById("homeScreen");
  const levelSelectScreen = document.getElementById("levelSelectScreen");
  const gameScreen = document.getElementById("gameScreen");

  // Buttons / controls
  const btnStart = document.getElementById("btnStart");
  const levelContainer = document.getElementById("levelContainer");
  const btnBackFromLevels = document.getElementById("btnBackFromLevels");
  const btnResetProgress = document.getElementById("btnResetProgress");

  const btnBackToLevels = document.getElementById("btnBackToLevels");
  const gameTitle = document.getElementById("gameTitle");
  const grid = document.getElementById("grid");
  const answerInput = document.getElementById("answerInput");
  const btnSubmit = document.getElementById("btnSubmit");
  const btnRestart = document.getElementById("btnRestart");
  const btnNext = document.getElementById("btnNext");
  const gameMessage = document.getElementById("gameMessage");

  const overlay = document.getElementById("overlay");
  const overlayText = document.getElementById("overlayText");
  const overlayClose = document.getElementById("overlayClose");

  // Levels data should be provided by levels.js
  if(!window.levels || !Array.isArray(window.levels)){
    console.error("levels data tidak ditemukan. Pastikan levels.js sudah ter-load.");
    return;
  }

  let currentLevel = 0;
  const maxLevel = window.levels.length - 1;
  let currentQuestion = null; // {obj, cell}

  // helper show screen
  function showScreen(screen){
    [homeScreen, levelSelectScreen, gameScreen].forEach(s=> s.classList.remove('active'));
    screen.classList.add('active');
  }

  // start -> buka pilih level
  btnStart.onclick = () => {
    buildLevelButtons();
    showScreen(levelSelectScreen);
  };

  btnBackFromLevels.onclick = () => showScreen(homeScreen);
  btnResetProgress.onclick = () => {
    localStorage.removeItem('tts_progress');
    buildLevelButtons();
    alert('Progress direset.');
  };

  btnBackToLevels.onclick = () => {
    buildLevelButtons();
    showScreen(levelSelectScreen);
  };

  btnRestart.onclick = () => loadLevel(currentLevel);
  btnNext.onclick = () => {
    if(currentLevel < maxLevel) loadLevel(currentLevel+1);
  };

  // build level selection buttons
  function buildLevelButtons(){
    levelContainer.innerHTML = '';
    const progress = JSON.parse(localStorage.getItem('tts_progress')||'{}');
    for(let i=0;i<window.levels.length;i++){
      const b = document.createElement('div');
      b.className = 'level-btn';
      b.innerText = 'Level ' + (i+1);
      if(progress[i] && progress[i].completed) b.classList.add('selesai');
      b.onclick = ()=>{
        loadLevel(i);
        showScreen(gameScreen);
      };
      levelContainer.appendChild(b);
    }

    // show all-done message if every level done
    const allDone = window.levels.every((_,idx)=> { const p = JSON.parse(localStorage.getItem('tts_progress')||'{}'); return p[idx] && p[idx].completed; });
    document.getElementById('allDoneMsg').classList.toggle('hidden', !allDone);
  }

  // load level -> render grid
  function loadLevel(levelIndex){
    currentLevel = levelIndex;
    gameTitle.innerText = 'Level ' + (levelIndex+1);
    gameMessage.innerText = '';
    btnNext.disabled = true;

    const levelData = window.levels[levelIndex];
    grid.innerHTML = '';

    for(let i=0;i<25;i++){
      const cell = document.createElement('div');
      cell.className = 'cell';
      if(levelData.questions[i]){
        const qObj = levelData.questions[i];
        // show number label (small) and visible number
        const num = document.createElement('div');
        num.className = 'num';
        num.innerText = qObj.number;
        cell.appendChild(num);

        const visible = document.createElement('div');
        visible.className = 'label';
        visible.innerText = qObj.number; // could show icon or number
        cell.appendChild(visible);

        cell.onclick = ()=> askQuestion(qObj, cell);
        cell.dataset.hasQuestion = '1';
      } else {
        cell.classList.add('locked');
      }
      grid.appendChild(cell);
    }

    // mark previously correct from progress
    const progress = JSON.parse(localStorage.getItem('tts_progress')||'{}');
    if(progress[levelIndex] && progress[levelIndex].correctIndices){
      progress[levelIndex].correctIndices.forEach(idx=>{
        const c = grid.children[idx];
        if(c) c.classList.add('correct');
      });
    }
  }

  // popup question flow
  function askQuestion(questionObj, cell){
    currentQuestion = {questionObj, cell};
    overlayText.innerText = questionObj.q || questionObj.text || '---';
    answerInput.value = '';
    overlay.classList.remove('hidden');

    // submit (replace handler to avoid duplicates)
    btnSubmit.onclick = () => {
      const val = answerInput.value.trim();
      // allow numeric equality; convert to number when possible
      const userAnswer = isNaN(val) ? val : Number(val);
      const correctAnswer = questionObj.answer;
      if(userAnswer == correctAnswer){
        cell.classList.remove('wrong');
        cell.classList.add('correct');
        saveProgressMarkCorrect(currentLevel, Array.prototype.indexOf.call(grid.children, cell));
        gameMessage.innerText = 'Benar!';
      } else {
        cell.classList.add('wrong');
        gameMessage.innerText = 'Salah, coba lagi.';
        setTimeout(()=> cell.classList.remove('wrong'), 600);
      }
      overlay.classList.add('hidden');
      checkLevelComplete();
    };

    overlayClose.onclick = ()=>{
      overlay.classList.add('hidden');
    };
  }

  function saveProgressMarkCorrect(levelIdx, cellIdx){
    const raw = localStorage.getItem('tts_progress')||'{}';
    const obj = JSON.parse(raw);
    if(!obj[levelIdx]) obj[levelIdx] = { correctIndices: [], completed: false };
    if(!obj[levelIdx].correctIndices.includes(cellIdx)) obj[levelIdx].correctIndices.push(cellIdx);
    localStorage.setItem('tts_progress', JSON.stringify(obj));
  }

  function checkLevelComplete(){
    const cells = document.querySelectorAll('.cell');
    let benar = 0;
    cells.forEach(c=>{ if(c.classList.contains('correct')) benar++; });

    const total = Object.keys(window.levels[currentLevel].questions).length;
    if(benar === total){
      // mark level complete in progress
      const raw = localStorage.getItem('tts_progress')||'{}';
      const obj = JSON.parse(raw);
      if(!obj[currentLevel]) obj[currentLevel] = { correctIndices: [], completed: true };
      obj[currentLevel].completed = true;
      localStorage.setItem('tts_progress', JSON.stringify(obj));

      gameMessage.innerText = 'Selamat — level selesai!';
      btnNext.disabled = currentLevel >= maxLevel ? true : false;
      // auto-enable next
      if(currentLevel < maxLevel) btnNext.disabled = false;

      // small delay lalu ke level berikutnya
      setTimeout(()=>{
        if(currentLevel < maxLevel){
          loadLevel(currentLevel+1);
        } else {
          // kembali ke level select
          buildLevelButtons();
          showScreen(levelSelectScreen);
        }
      }, 800);
    }
  }

  // initial
  buildLevelButtons();
  showScreen(homeScreen);
});
