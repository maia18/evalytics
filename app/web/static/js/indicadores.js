const list = document.querySelector('#indicator-list');
const search = document.querySelector('#search');
const resultCount = document.querySelector('#result-count');
const totalCount = document.querySelector('#total-count');
let indicators = [];
let axis = 0;

function render() {
  const query = (search.value || '').trim().toLocaleLowerCase('pt-BR');
  const filtered = indicators.filter((item) => {
    const matchesAxis = !axis || item.eixo === axis;
    const searchable = `${item.titulo} ${item.descricao || ''} ${Object.values(item.criterios || {}).join(' ')}`.toLocaleLowerCase('pt-BR');
    return matchesAxis && searchable.includes(query);
  });
  resultCount.textContent = `Exibindo ${filtered.length} de ${indicators.length} indicadores`;
  list.innerHTML = filtered.length ? filtered.map((item, index) => `<article class="indicator-card"><div class="card-top"><span class="axis-tag axis-${item.eixo}">EIXO ${item.eixo}</span><span class="indicator-number">${String(indicators.indexOf(item) + 1).padStart(2, '0')}</span></div><h2>${escapeHtml(item.titulo)}</h2>${item.descricao ? `<p class="indicator-description">${escapeHtml(item.descricao)}</p>` : ''}<details><summary>Consultar critérios de avaliação</summary><ol class="criteria-list">${Object.entries(item.criterios || {}).map(([score, text]) => `<li><b>${escapeHtml(score)}</b><span>${escapeHtml(text)}</span></li>`).join('')}</ol></details></article>`).join('') : '<p class="empty-state">Nenhum indicador encontrado. Tente outra busca ou eixo.</p>';
}

function escapeHtml(value) { return String(value).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

search.addEventListener('input', render);
document.querySelectorAll('.chip').forEach((chip) => chip.addEventListener('click', () => {
  axis = Number(chip.dataset.axis);
  document.querySelectorAll('.chip').forEach((item) => item.classList.toggle('active', item === chip));
  render();
}));
fetch('/api/catalogo-indicadores').then((response) => { if (!response.ok) throw new Error(); return response.json(); }).then((data) => {
  indicators = data;
  if (totalCount) totalCount.textContent = String(data.length);
  render();
}).catch(() => { list.innerHTML = '<p class="empty-state">Não foi possível carregar os indicadores agora.</p>'; });
