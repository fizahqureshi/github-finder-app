 const AUTH_TOKEN = ''; 
const PER_PAGE = 5;

const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const clearBtn = document.getElementById('clearBtn');
const avatarImg = document.getElementById('avatarImg');
const nameEl = document.getElementById('name');
const loginEl = document.getElementById('login');
const bioEl = document.getElementById('bio');
const repoCountEl = document.getElementById('repoCount');
const followersEl = document.getElementById('followers');
const followingEl = document.getElementById('following');
const profileLink = document.getElementById('profileLink');
const repoList = document.getElementById('repoList');
const loadMoreBtn = document.getElementById('loadMore');
const sortSelect = document.getElementById('sortSelect');
const loadingEl = document.getElementById('loading');
const errorEl = document.getElementById('error');

let username = '';
let page = 1;
let repos = [];

function headers() {
  const h = { 'Accept': 'application/vnd.github+json' };
  if (AUTH_TOKEN) h['Authorization'] = `token ${AUTH_TOKEN}`;
  return h;
}

function showLoading(show=true){ loadingEl.classList.toggle('hidden', !show); }
function showError(msg){ errorEl.textContent = msg; errorEl.classList.toggle('hidden', !msg); }

async function fetchProfile(user){
  const res = await fetch(`https://api.github.com/users/${user}`, { headers: headers() });
  if (res.status === 404) throw new Error('User not found');
  if (!res.ok) throw new Error('Error fetching profile');
  return res.json();
}

async function fetchRepos(user, page=1){
  const res = await fetch(`https://api.github.com/users/${user}/repos?per_page=${PER_PAGE}&page=${page}`, { headers: headers() });
  if (!res.ok) throw new Error('Error fetching repos');
  return res.json();
}

function renderProfile(p){
  avatarImg.src = p.avatar_url;
  nameEl.textContent = p.name || p.login;
  loginEl.textContent = `@${p.login}`;
  bioEl.textContent = p.bio || 'No bio available.';
  repoCountEl.textContent = p.public_repos;
  followersEl.textContent = p.followers;
  followingEl.textContent = p.following;
  profileLink.href = p.html_url;
}

function renderRepos(list, append=false){
  if (!append) repoList.innerHTML = '';
  list.forEach(r => {
    const el = document.createElement('div');
    el.className = 'repo';
    el.innerHTML = `
      <h3><a href="${r.html_url}" target="_blank">${r.name}</a></h3>
      <p>${r.description || ''}</p>
      <div class="small">⭐ ${r.stargazers_count} • Updated ${new Date(r.updated_at).toLocaleDateString()}</div>
    `;
    repoList.appendChild(el);
  });
}

function sortRepos(by){
  if (by === 'updated') repos.sort((a,b)=> new Date(b.updated_at)-new Date(a.updated_at));
  if (by === 'stars') repos.sort((a,b)=> b.stargazers_count-a.stargazers_count);
  if (by === 'name') repos.sort((a,b)=> a.name.localeCompare(b.name));
  renderRepos(repos);
}

async function loadUser(user){
  username = user;
  page = 1; repos = [];
  showLoading(true); showError('');
  try{
    const profile = await fetchProfile(username);
    renderProfile(profile);
    repos = await fetchRepos(username, page);
    renderRepos(repos);
  }catch(e){ showError(e.message); }
  finally{ showLoading(false); }
}

async function loadMore(){
  page++;
  try{
    const more = await fetchRepos(username, page);
    repos = repos.concat(more);
    sortRepos(sortSelect.value);
  }catch(e){ showError(e.message); }
}

searchBtn.addEventListener('click', ()=>{ if (searchInput.value) loadUser(searchInput.value.trim()); });
clearBtn.addEventListener('click', ()=>{ searchInput.value=''; repoList.innerHTML=''; showError(''); });
loadMoreBtn.addEventListener('click', loadMore);
sortSelect.addEventListener('change', ()=> sortRepos(sortSelect.value));
