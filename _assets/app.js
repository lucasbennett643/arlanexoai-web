const one = selector => document.querySelector(selector);
const menu = one('#menu');
function toggleMenu(open) {
  one('nav').classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
}
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') === 'false');
one('nav').onclick = () => toggleMenu(false);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && one('nav').classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});

function selectButton(group, index) {
  document.querySelectorAll(group + ' button').forEach((button, i) =>
    button.setAttribute('aria-pressed', i === index));
}

const form = one('#calc');
if (form) {
  const {distance, gain, pace} = form.elements;
  const output = one('output');
  const hint = output.textContent;
  let metric = false;
  const scale = () => metric ? [1.609344, 0.3048] : [1, 1];
  function resetResult() {
    output.className = '';
    output.textContent = hint;
    if (location.hash.includes('=')) history.replaceState(null, '', '#plan');
  }
  function units(next) {
    const before = scale();
    metric = next;
    selectButton('.units', Number(next));
    const after = scale();
    [distance, gain].forEach((field, i) => {
      field.min = i ? 0 : 0.01 * after[i];
      field.max = (i ? 1000000 : 10000) * after[i];
      if (field.value) field.value = +(field.value / before[i] * after[i]).toFixed(6);
      field.nextElementSibling.textContent = (metric ? ['km','m'] : ['mi','ft'])[i];
    });
    [...pace.options].forEach((option,i) => {
      const speed = metric ? (option.value * after[0]).toFixed(1)+' km/h' : option.value+' mph';
      option.textContent = ['Relaxed','Moderate','Brisk'][i]+' ('+speed+')';
    });
  }
  document.querySelectorAll('.units button').forEach((button,i) => {
    button.onclick = () => {
      if (metric === Boolean(i)) return;
      units(Boolean(i));
      if (output.className) calculate();
    };
  });
  form.oninput = resetResult;
  function calculate() {
    const [length, height] = scale();
    const minutes = Math.max(1, Math.round(60*(distance.value/length/pace.value + gain.value/height/2000)));
    output.className = 'result';
    output.textContent = 'Estimated moving time · '+Math.floor(minutes/60)+' h '+minutes%60+' min';
    const params = new URLSearchParams({d:distance.value,g:gain.value,p:pace.value,u:Number(metric)});
    history.replaceState(null,'','#'+params);
  }
  form.onsubmit = e => { e.preventDefault(); calculate(); };
  function restore() {
  const saved = new URLSearchParams(location.hash.slice(1));
  if (saved.has('d') && saved.has('g')) {
    units(saved.get('u') === '1');
    distance.value = saved.get('d');
    gain.value = saved.get('g');
    if (['2','3','4'].includes(saved.get('p'))) pace.value = saved.get('p');
    if (form.checkValidity()) calculate();
    else { form.reset(); units(false); resetResult(); }
  }

  }
  restore();
  window.addEventListener('hashchange', () => {
    if (location.hash.startsWith('#d=')) {
      restore();
      form.scrollIntoView();
    }
  });

  const lessons = [
    [one('.split h3').textContent,one('.split p').textContent,one('figcaption').textContent],
    ['Count every climb','Add an hour for every 2,000 feet of uphill travel. A route with 1,200 feet of gain adds 36 minutes to your base time, even if you end where you started.','1,200 ft of ascent · 36 min added'],
    ['Compare walking speeds','The same 6.5 miles and 1,200 feet of gain take about 3 hours and 51 minutes at 2 mph. Switch to 3 mph and the estimate drops by 65 minutes.','Moderate · 2 h 46 min including ascent']
  ];
  document.querySelectorAll('.tabs button').forEach((button,i) => {
    button.onclick = () => {
      selectButton('.tabs',i);
      [one('.split h3').textContent,one('.split p').textContent,one('figcaption').textContent] = lessons[i];
      one('figure img').src = './_assets/profile'+i+'.svg';
      one('figure img').alt = lessons[i][2];
    };
  });
  document.querySelectorAll('details').forEach(item => {
    item.ontoggle = () => {
      if (item.open) document.querySelectorAll('details[open]').forEach(other => {
        if (item !== other) other.open = false;
      });
    };
  });
}

if (one('#trails')) {
  const trails = [
    ['Cedar Lake Loop','Lakeshore',2.4,140,0],
    ['Granite Saddle','Alpine pass',6.5,1200,1],
    ['Juniper Basin','Desert canyon',4.8,730,2],
    ['Heron Marsh','Wetland boardwalk',1.6,25,0],
    ['Twin Falls Path','Forest waterfalls',3.7,580,2],
    ['Westwind Traverse','Exposed ridge',11.2,3100,1],
    ['Alder Creek','Riverside forest',5.1,340,0],
    ['Beacon Point','Coastal cliffs',7.4,910,2],
    ['Larkspur Meadows','Alpine grassland',8.9,1680,2],
    ['Copper Peak','Rocky summit',9.6,3650,1]
  ];
  const search = one('[type=search]');
  function render() {
    const query = search.value.toLowerCase().trim();
    const matches = trails.filter(([name,type,d,g]) =>
      (name+' '+type+' '+d+' mi '+g+' ft').toLowerCase().includes(query));
    one('#count').textContent = matches.length ? matches.length+' of 10 trails' : 'No matches. Try forest or alpine.';
    one('#trails').innerHTML = matches.map(([name,type,d,g,i]) =>
      `<a href="./#d=${d}&amp;g=${g}"><img src="./_assets/profile${i}.svg" alt=""><h2>${name}</h2><p>${type} · ${d} mi · ${g} ft gain</p>Estimate time →</a>`).join('');
  }
  search.oninput = render;
  render();
}
