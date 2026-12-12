const team = document.querySelector('#team-list');
fetch('/api/desenvolvedores?v=2', { cache: 'no-store' }).then((response) => { if (!response.ok) throw new Error(); return response.json(); }).then((people) => {
  const active = people.filter((person) => person.ativo).sort((a, b) => a.ordem - b.ordem);
  team.innerHTML = active.map((person) => `<article class="person-row"><span class="person-avatar" aria-hidden="true">${person.nome.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toLocaleUpperCase('pt-BR')}</span><div class="person-info"><h2>${escapeHtml(person.nome)}</h2><span class="person-role">${escapeHtml(person.funcao)}</span></div><div class="profile-links"><a href="${safeGithub(person.github)}" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>${person.linkedin ? `<a href="${safeLinkedIn(person.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>` : ''}</div></article>`).join('');
}).catch(() => { team.innerHTML = '<p class="empty-state">Não foi possível carregar a equipe agora.</p>'; });
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function safeGithub(value) { try { const url = new URL(value); return url.protocol === 'https:' && url.hostname === 'github.com' ? url.href : '#'; } catch { return '#'; } }
function safeLinkedIn(value) { try { const url = new URL(value); return url.protocol === 'https:' && ['linkedin.com', 'www.linkedin.com'].includes(url.hostname) ? url.href : '#'; } catch { return '#'; } }

