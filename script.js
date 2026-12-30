
const PASSWORD = 'josebento';
const KEY = 'josebento_superapp_v3';

let data = {
  profile: {},
  food: [],
  routine: [],
  health: [],
  memories: [],
  dates: []
};

// CARREGAR DADOS
function load() {
  try {
    data = JSON.parse(localStorage.getItem(KEY)) || data;
  } catch (e) {}
}

// SALVAR DADOS
function save() {
  localStorage.setItem(KEY, JSON.stringify(data));
  render();
  toast('Salvo neste navegador 💙');
}

// ENTRAR
function login() {
  if (document.getElementById('pin').value === PASSWORD) {
    load();

    document.getElementById('login').classList.add('hidden');
    document.getElementById('app').classList.remove('hidden');

    render();
  } else {
    document.getElementById('err').textContent =
      'Senha incorreta. Tente novamente.';
  }
}

// ENTER PARA ENTRAR
document.getElementById('pin').addEventListener('keydown', e => {
  if (e.key === 'Enter') login();
});

// SAIR
function logout() {
  document.getElementById('app').classList.add('hidden');
  document.getElementById('login').classList.remove('hidden');
  document.getElementById('pin').value = '';
}

// NAVEGAÇÃO
function show(id, btn) {
  document.querySelectorAll('.page').forEach(x =>
    x.classList.remove('active')
  );

  document.getElementById(id).classList.add('active');

  document.querySelectorAll('.side button').forEach(x =>
    x.classList.remove('active')
  );

  if (btn) btn.classList.add('active');
}

// PEGAR VALORES
function val(id) {
  return document.getElementById(id).value;
}

// SALVAR PERFIL
function saveProfile() {
  data.profile = {
    name: val('name'),
    birth: val('birth'),
    time: val('birthtime'),
    important: val('important'),
    notes: val('profileNotes')
  };

  save();
}

// ADICIONAR REGISTROS
function add(type) {
  let ids = {
    food: ['foodDate', 'foodName', 'foodNotes'],
    routine: ['routineDate', 'routineName', 'routineNotes'],
    health: ['healthDate', 'healthName', 'healthNotes'],
    dates: ['dateDate', 'dateName', 'dateNotes']
  };

  let a = ids[type];

  let o = {
    id: Date.now(),
    date: val(a[0]),
    name: val(a[1]),
    notes: val(a[2])
  };

  if (type === 'food') {
    o.amount = val('foodAmount');
  }

  if (type === 'health') {
    o.kind = val('healthType');
    o.next = val('healthNext');
  }

  data[type].push(o);

  save();

  a.forEach(x => document.getElementById(x).value = '');
}

// ADICIONAR MEMÓRIA COM FOTO
async function addMemory() {
  let o = {
    id: Date.now(),
    date: val('memoryDate'),
    name: val('memoryName'),
    notes: val('memoryNotes')
  };

  let f = document.getElementById('memoryPhoto').files[0];

  if (f) {
    if (f.size > 500000) {
      toast('Escolha uma foto menor que 500 KB');
      return;
    }

    o.photo = await new Promise(r => {
      let fr = new FileReader();

      fr.onload = () => r(fr.result);

      fr.readAsDataURL(f);
    });
  }

  data.memories.push(o);

  save();
}

// PROTEGER TEXTO INSERIDO
function esc(s) {
  return String(s || '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[c]));
}

// MOSTRAR REGISTROS
function draw(type, id) {
  let el = document.getElementById(id);
  let arr = data[type] || [];

  el.innerHTML = arr.length
    ? arr.slice().reverse().map(x => `
      <div class="entry">
        <div>
          <b>${esc(x.name || x.kind || 'Registro')}</b>

          <small>
            📅 ${esc(x.date)}
            ${x.amount ? ' · ' + esc(x.amount) : ''}
            <br>${esc(x.notes || '')}
            ${x.next ? ' · Próximo: ' + esc(x.next) : ''}
          </small>

          ${x.photo ? `<img src="${x.photo}" alt="Foto da memória">` : ''}
        </div>

        <button class="danger" onclick="del('${type}',${x.id})">
          Excluir
        </button>
      </div>
    `).join('')
    : '<p class="hint">Ainda não há registros. O primeiro momento já pode ser guardado! 💙</p>';
}

// EXCLUIR REGISTROS
function del(t, id) {
  if (confirm('Deseja excluir este registro?')) {
    data[t] = data[t].filter(x => x.id !== id);
    save();
  }
}

// ATUALIZAR SITE
function render() {
  let p = data.profile || {};

  document.getElementById('name').value = p.name || 'José Bento';
  document.getElementById('birth').value = p.birth || '';
  document.getElementById('birthtime').value = p.time || '';
  document.getElementById('important').value = p.important || '';
  document.getElementById('profileNotes').value = p.notes || '';

  ['food', 'routine', 'health', 'memories', 'dates'].forEach(t =>
    draw(t, t + 'Items')
  );

  let n = Object.values(data)
    .filter(Array.isArray)
    .reduce((s, a) => s + a.length, 0);

  document.getElementById('total').textContent = n;
  document.getElementById('healthCount').textContent = data.health.length;
  document.getElementById('memoryCount').textContent = data.memories.length;

  document.getElementById('recent').innerHTML = n
    ? ['food', 'routine', 'health', 'memories', 'dates']
      .flatMap(t => data[t].map(x => ({...x, type: t})))
      .sort((a, b) => b.id - a.id)
      .slice(0, 5)
      .map(x => `
        <div class="entry">
          <div>
            <b>${esc(x.name || x.kind)}</b>
            <small>${esc(x.date)} · ${esc(x.type)}</small>
          </div>
        </div>
      `).join('')
    : 'Ainda não há registros.';
  
  if (p.birth) {
    let d = new Date(p.birth + 'T12:00:00');
    let days = Math.floor((Date.now() - d) / 86400000);

    document.getElementById('babyAge').textContent =
      days >= 0 ? days + ' dias' : 'José Bento';
  } else {
    document.getElementById('babyAge').textContent = 'José Bento';
  }
}

// MENSAGEM DE SALVAMENTO
function toast(t) {
  let x = document.createElement('div');

  x.className = 'toast';
  x.textContent = t;

  document.body.appendChild(x);

  setTimeout(() => x.remove(), 2200);
}

// ASSISTENTE IA
async function askAI() {
  let q = val('ask').trim();

  if (!q) return;

  let log = document.getElementById('chatlog');

  log.innerHTML += `<div class="bubble user">${esc(q)}</div>`;

  document.getElementById('ask').value = '';

  try {
    let r = await fetch('/api/ask', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({question: q})
    });

    if (!r.ok) throw Error('IA não configurada');

    let j = await r.json();

    log.innerHTML += `
      <div class="bubble bot">
        ${esc(j.answer || 'Não recebi resposta.')}
      </div>
    `;

  } catch (e) {
    log.innerHTML += `
      <div class="bubble bot">
        A área está pronta, mas a IA ainda não foi conectada ao servidor.
        Para ativá-la, configure o endpoint seguro /api/ask.
        Não use respostas automáticas para decisões médicas,
        alimentação ou remédios de bebê. 💙
      </div>
    `;
  }

  log.scrollTop = log.scrollHeight;
}
