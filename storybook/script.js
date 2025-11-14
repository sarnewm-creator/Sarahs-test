// Interactive storybook: Dance & Gemstones
// Simple accessible story for young children.
// Saves progress to localStorage.

(function(){
  // Story configuration
  const GEMS = [
    { id: 'ruby',   name: 'Ruby',   color: '#ff4d6d', found: false },
    { id: 'sapphire',name: 'Sapphire',color: '#3b82f6', found: false },
    { id: 'emerald', name: 'Emerald', color: '#22c55e', found: false },
    { id: 'amethyst',name: 'Amethyst',color: '#9b66d3', found: false },
    { id: 'topaz',   name: 'Topaz',   color: '#f6c85f', found: false }
  ];

  // UI elements
  const narrationEl = document.getElementById('narration');
  const moves = document.querySelectorAll('.move');
  const dancer = document.getElementById('dancer');
  const gemsArea = document.getElementById('gems-area');
  const inventoryEl = document.getElementById('gems-inventory');
  const narrationToggle = document.getElementById('narrationToggle');
  const resetBtn = document.getElementById('reset');

  // Settings
  let narrationOn = true;
  let found = {}; // map id -> boolean
  let voice = null;

  // Initialize
  function init(){
    loadProgress();
    updateInventoryUI();
    speak("Welcome! Tap a dance move to help Luna collect magical gemstones.", true);
    setupEvents();
  }

  function setupEvents(){
    moves.forEach(btn => {
      btn.addEventListener('click', ()=> {
        const move = btn.dataset.move;
        performMove(move);
      });
    });

    narrationToggle.addEventListener('click', toggleNarration);
    resetBtn.addEventListener('click', resetProgress);
    window.addEventListener('keydown', (e) => {
      if (e.key === '1') performMove('twirl');
      if (e.key === '2') performMove('jump');
      if (e.key === '3') performMove('clap');
    });

    // voice selection (choose a child friendly voice if available)
    if ('speechSynthesis' in window) {
      const voices = window.speechSynthesis.getVoices();
      voice = voices.find(v=>/female|child|young|samantha|ellen/i.test(v.name)) || voices[0];
      // Some browsers populate voices asynchronously
      window.speechSynthesis.onvoiceschanged = () => {
        const voices2 = window.speechSynthesis.getVoices();
        voice = voices2.find(v=>/female|child|young|samantha|ellen/i.test(v.name)) || voices2[0];
      }
    }
  }

  function performMove(move){
    // Play an animation and short narration, then maybe spawn a gem
    clearAnimations();
    if (move === 'twirl'){
      dancer.classList.add('animate-twirl');
      narrate("Luna twirls around like a little wind.");
    } else if (move === 'jump'){
      dancer.classList.add('animate-jump');
      narrate("She jumps high into the sky with a giggle.");
    } else if (move === 'clap'){
      dancer.classList.add('animate-clap');
      narrate("Luna claps her hands to the beat.");
    }

    // chance to find a gem depends on move (so kids can try different moves)
    setTimeout(()=> {
      maybeSpawnGem(move);
      // reset dancer animation after a moment
      setTimeout(clearAnimations, 900);
    }, 450);
  }

  function clearAnimations(){
    dancer.classList.remove('animate-twirl','animate-jump','animate-clap');
  }

  function maybeSpawnGem(move){
    // Determine probability and which gem type based on move
    // Twirl: higher chance for ruby or amethyst
    // Jump: emerald or topaz
    // Clap: sapphire or any
    const available = GEMS.filter(g => !found[g.id]);
    if (available.length === 0){
      narrate("Oh! All gems are already collected. Time for the final sparkly dance!");
      if (Object.keys(found).length === GEMS.length) celebrateFinal();
      return;
    }

    // base chance
    const baseChance = 0.65; // fairly generous for toddlers: 65% chance to find something
    const roll = Math.random();
    if (roll <= baseChance){
      // choose gem by move bias
      const biased = biasPick(available, move);
      spawnGem(biased);
    } else {
      // friendly message
      const messages = [
        "Not this time, but try again! 🌟",
        "Keep dancing — magic loves a happy dancer!",
        "Almost! Give another move a try."
      ];
      narrate(messages[Math.floor(Math.random()*messages.length)]);
    }
  }

  function biasPick(list, move){
    const map = {
      twirl: ['ruby','amethyst','sapphire'],
      jump: ['emerald','topaz','ruby'],
      clap: ['sapphire','topaz','emerald','amethyst','ruby']
    };
    const order = map[move] || map.clap;
    // find first available in preferred order; otherwise pick random
    for (let id of order){
      const gem = list.find(g=>g.id===id);
      if (gem) return gem;
    }
    return list[Math.floor(Math.random()*list.length)];
  }

  function spawnGem(gem){
    // create gem element at a random position over the stage
    const el = document.createElement('button');
    el.className = 'gem';
    el.setAttribute('aria-label', `A glowing ${gem.name} gem. Tap to collect.`);
    el.style.background = gem.color;
    el.textContent = gem.name[0]; // letter icon
    // random position inside scene area (avoid edges)
    const sceneRect = document.getElementById('scene').getBoundingClientRect();
    const x = 30 + Math.random()*(sceneRect.width - 120);
    const y = 30 + Math.random()*(sceneRect.height - 120);
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;

    // add sparkle effect
    const sparkle = document.createElement('div');
    sparkle.className = 'sparkle';
    sparkle.style.left = `${x + 18}px`;
    sparkle.style.top = `${y + 6}px`;
    gemsArea.appendChild(sparkle);

    // animation
    sparkle.animate([{opacity:0},{opacity:1},{opacity:0}], {duration:900,iterations:1});

    // click to collect
    el.addEventListener('click', ()=> {
      collectGem(gem, el, sparkle);
    });

    gemsArea.appendChild(el);
    narrate(`Look! A ${gem.name} appeared! Tap it to collect.`);
    playChime(gem.color);
  }

  function collectGem(gem, el, sparkle){
    if (found[gem.id]) return; // already collected
    found[gem.id] = true;
    // animate sparkle and remove gem element
    sparkle.remove();
    // small "pick up" animation
    el.animate([{transform:'scale(1)'},{transform:'scale(1.25)'},{transform:'scale(0)'}],{duration:450,fill:'forwards'});
    setTimeout(()=> el.remove(), 300);
    narrate(`You found a ${gem.name}! How wonderful!`);
    playCollectSound(gem.color);
    updateInventoryUI();
    saveProgress();

    // if all found, celebrate
    if (Object.keys(found).length === GEMS.length) {
      setTimeout(()=> celebrateFinal(), 800);
    }
  }

  function updateInventoryUI(){
    inventoryEl.innerHTML = '';
    GEMS.forEach(g=>{
      const div = document.createElement('div');
      div.className = 'inv-gem';
      div.textContent = g.name[0];
      div.title = g.name;
      div.style.background = found[g.id] ? g.color : '#eee';
      div.style.color = found[g.id] ? '#fff' : '#6b6b6b';
      inventoryEl.appendChild(div);
    });
  }

  function celebrateFinal(){
    narrate("Hooray! All the magical gemstones are collected. Now Luna can make a sparkling necklace. Let's do the special dance!");
    // big sparkle animation on stage
    const confetti = document.createElement('div');
    confetti.style.position = 'absolute';
    confetti.style.left = '0';
    confetti.style.top = '0';
    confetti.style.width = '100%';
    confetti.style.height = '100%';
    confetti.style.pointerEvents = 'none';
    document.getElementById('scene').appendChild(confetti);

    // create colorful bursts
    for (let i=0;i<24;i++){ 
      const dot = document.createElement('div');
      dot.style.position='absolute';
      dot.style.width='12px';dot.style.height='12px';dot.style.borderRadius='50%';
      dot.style.left= Math.random()*100 + '%';
      dot.style.top= Math.random()*100 + '%';
      dot.style.background = ['#ff4d6d','#3b82f6','#22c55e','#9b66d3','#f6c85f'][i%5];
      dot.style.opacity = '0';
      confetti.appendChild(dot);
      dot.animate([{opacity:0, transform:'translateY(0) scale(0.6)'},{opacity:1, transform:`translateY(-40px) scale(1)`},{opacity:0, transform:'translateY(-80px) scale(0.2)'}], {duration:1400+Math.random()*800, delay:Math.random()*400});
    }
    playVictorySound();
    // final dance
    dancer.classList.add('animate-twirl');
    setTimeout(()=> dancer.classList.remove('animate-twirl'), 1800);
  }

  // Accessibility: speak text if narration enabled
  function narrate(text){
    narrationEl.textContent = text;
    if (narrationOn && 'speechSynthesis' in window){
      window.speechSynthesis.cancel();
      const ut = new SpeechSynthesisUtterance(text);
      if (voice) ut.voice = voice;
      ut.rate = 0.95;
      ut.pitch = 1.05;
      window.speechSynthesis.speak(ut);
    }
  }

  function speak(text, force){
    if (!force && !narrationOn) return;
    narrate(text);
  }

  function toggleNarration(){
    narrationOn = !narrationOn;
    narrationToggle.textContent = narrationOn ? '🔊 Narration: On' : '🔈 Narration: Off';
    narrationToggle.setAttribute('aria-pressed', String(narrationOn));
    if (!narrationOn && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    saveProgress();
  }

  // Sounds (simple chime using WebAudio or fallback beep)
  function playChime(color){
    // small pop sound using WebAudio
    if (!window.AudioContext) return;
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = 'sine';
      // pitch based on color hex
      const pitch = 220 + (parseInt(color.slice(1),16) % 200);
      o.frequency.value = pitch;
      g.gain.value = 0;
      o.connect(g); g.connect(ac.destination);
      o.start();
      g.gain.linearRampToValueAtTime(0.12, ac.currentTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.45);
      o.stop(ac.currentTime + 0.5);
    } catch(e){}
  }

  function playCollectSound(){
    // quick double chime
    playChime('#fff');
    setTimeout(()=>playChime('#fff'), 150);
  }

  function playVictorySound(){
    if (!window.AudioContext) return;
    try {
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      const notes = [440, 660, 880, 660];
      let time = ac.currentTime;
      notes.forEach((n,i)=>{
        const o = ac.createOscillator();
        const g = ac.createGain();
        o.type = 'triangle';
        o.frequency.value = n;
        g.gain.value = 0.001;
        o.connect(g); g.connect(ac.destination);
        o.start(time + i*0.12);
        g.gain.linearRampToValueAtTime(0.15, time + i*0.12 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, time + i*0.12 + 0.26);
        o.stop(time + i*0.12 + 0.3);
      });
    } catch(e){}
  }

  // Persistence
  function saveProgress(){
    const data = { found, narrationOn };
    try {
      localStorage.setItem('dance-gems-progress', JSON.stringify(data));
    } catch(e){}
  }

  function loadProgress(){
    try {
      const raw = localStorage.getItem('dance-gems-progress');
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data && data.found) {
        found = data.found;
      } else found = {};
      narrationOn = (typeof data.narrationOn === 'boolean') ? data.narrationOn : true;
      narrationToggle.textContent = narrationOn ? '🔊 Narration: On' : '🔈 Narration: Off';
      narrationToggle.setAttribute('aria-pressed', String(narrationOn));
    } catch(e){
      found = {};
      narrationOn = true;
    }
  }

  function resetProgress(){
    if (!confirm("Reset the story and collect gems again?")) return;
    found = {};
    saveProgress();
    updateInventoryUI();
    narrationToggle.textContent = '🔊 Narration: On';
    narrationOn = true;
    narrate("All set! Let's start dancing again.");
  }

  // Kick off
  init();
})();