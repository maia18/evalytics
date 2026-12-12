const team = document.querySelector('#team-list');
fetch('/api/desenvolvedores').then((response) => { if (!response.ok) throw new Error(); return response.json(); }).then((people) => {
  const active = people.filter((person) => person.ativo).sort((a, b) => a.ordem - b.ordem);
  team.innerHTML = active.map((person) => `<article class="person-card"><span class="person-avatar">${person.nome.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toLocaleUpperCase('pt-BR')}</span><span class="person-role">${escapeHtml(person.funcao)}</span><h2>${escapeHtml(person.nome)}</h2><a href="${safeGithub(person.github)}" target="_blank" rel="noopener noreferrer">Ver perfil no GitHub <span aria-hidden="true">↗</span></a></article>`).join('');
}).catch(() => { team.innerHTML = '<p class="empty-state">Não foi possível carregar a equipe agora.</p>'; });
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function safeGithub(value) { try { const url = new URL(value); return url.protocol === 'https:' && url.hostname === 'github.com' ? url.href : '#'; } catch { return '#'; } }
