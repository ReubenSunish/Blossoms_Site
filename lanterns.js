const root = document.documentElement;
const intro = document.getElementById('lantern-intro');
const motion = matchMedia('(prefers-reduced-motion: reduce)');

if (root.classList.contains('lantern-opening')) {
  if (motion.matches || typeof intro.animate !== 'function') {
    root.classList.remove('lantern-opening');
  } else {
    playIntro();
  }
}

function playIntro() {
  const sky = intro.querySelector('.lantern-sky');
  const skip = intro.querySelector('.intro-skip');
  const page = [...document.body.children].filter(element =>
    element !== intro && ['HEADER','MAIN','FOOTER','A'].includes(element.tagName));
  const compact = innerWidth < 580;
  const columns = compact ? 8 : 14;
  const rows = 9;
  const viewportHeight = intro.clientHeight;
  const fragment = document.createDocumentFragment();
  const lanterns = [];
  const random = (min,max) => min + Math.random() * (max-min);

  for (let row=0; row<rows; row++) {
    for (let column=0; column<columns; column++) {
      const lantern = document.createElement('span');
      const paper = document.createElement('span');
      lantern.className = 'intro-lantern';
      paper.className = 'lantern-paper';
      const x = (column + random(.17,.83)) / columns * 100;
      const y = (row + random(.13,.86)) / rows * 100;
      lantern.style.setProperty('--x',x+'%');
      lantern.style.setProperty('--y',y+'%');
      const depth = Math.random();
      const size = Math.min(118,innerWidth/columns*(.27+depth*1.04),viewportHeight/rows*(.36+depth*.87));
      lantern.style.setProperty('--size',size+'px');
      lantern.style.setProperty('--radiance',.62+depth*.38);
      lantern.style.setProperty('--tilt',random(-11,11)+'deg');
      lantern.append(paper);
      fragment.append(lantern);
      lanterns.push({element:lantern,y,depth});
    }
  }

  const animations = [];
  let finished = false;
  function finish() {
    if (finished) return;
    finished = true;
    const focusWasInside = intro.contains(document.activeElement);
    root.classList.remove('lantern-opening');
    page.forEach(element => { element.inert = false; });
    animations.forEach(animation => animation.cancel());
    clearTimeout(fallback);
    motion.removeEventListener('change',finish);
    intro.remove();
    if (focusWasInside) document.querySelector('.skip')?.focus();
    try { sessionStorage.setItem('blossoms-lantern-reveal','1'); } catch {}
  }

  const fallback = setTimeout(finish,4100);
  skip.addEventListener('click',finish);
  intro.addEventListener('keydown',event => {
    if (event.key === 'Escape') finish();
  });
  motion.addEventListener('change',finish,{once:true});
  page.forEach(element => { element.inert = true; });
  sky.append(fragment);

  for (const {element,y,depth} of lanterns) {
    const drift = random(-75,75)*(1+depth*.6);
    const lift = viewportHeight * y / 100 + 160;
    animations.push(element.animate([
      {transform:'translate(0, 0)',opacity:1},
      {transform:`translate(${drift*.48}px, -${lift*.36}px) scale(.92)`,opacity:1,offset:.52},
      {transform:`translate(${drift}px, -${lift}px) scale(.64)`,opacity:.6},
    ],{duration:random(1850,2450),delay:random(260,630),fill:'both',easing:'cubic-bezier(.38,.08,.48,1)'}));
  }

  const reveal = intro.animate([{opacity:1},{opacity:0}],{delay:2100,duration:950,fill:'forwards',easing:'ease-in-out'});
  animations.push(reveal);
  reveal.finished.then(finish,finish);
}
