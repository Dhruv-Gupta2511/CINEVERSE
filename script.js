const API_KEY = "60cf5786d1b191639d5db4721f36089f";
const BASE = "https://api.themoviedb.org/3";
const IMG = "https://image.tmdb.org/t/p/";
const DISCOVER = `${BASE}/discover/movie?sort_by=popularity.desc&include_adult=false&api_key=${API_KEY}`;

const grid = document.getElementById("section");
const form = document.getElementById("form");
const search = document.getElementById("query");
const sortSel = document.getElementById("sort");
const favBtn = document.getElementById("favToggle");
const modal = document.getElementById("modal");
const modalBody = document.getElementById("modal-body");

let movies = [];
let showFavsOnly = false;
let favs = new Set(JSON.parse(localStorage.getItem("favs") || "[]"));

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- Data ---------- */
async function getMovies(url, pages = 2) {
  const requests = [];
  for (let p = 1; p <= pages; p++) {
    requests.push(
      fetch(`${url}&page=${p}`).then(async (r) => {
        const data = await r.json().catch(() => ({}));
        if (!r.ok) {
          throw new Error(data.status_message || `Request failed (${r.status})`);
        }
        return data;
      })
    );
  }
  const results = await Promise.all(requests);
  return results.flatMap((d) => d.results || []);
}

async function load(url) {
  grid.innerHTML = `<p class="status">Loading…</p>`;
  try {
    movies = await getMovies(url);
    render();
  } catch (err) {
    const msg =
      err?.message && err.message !== "Failed to fetch"
        ? `Couldn't load movies: ${err.message}`
        : "Couldn't load movies. Check your connection.";
    grid.innerHTML = `<p class="status">${escapeHtml(msg)}</p>`;
  }
}

/* ---------- Rendering ---------- */
function sortedList(list) {
  const mode = sortSel.value;
  let copy = [...list];
  if (mode === "rating") copy = copy.filter((m) => m.vote_count > 50).sort((a, b) => b.vote_average - a.vote_average);
  if (mode === "newest") copy.sort((a, b) => (b.release_date || "").localeCompare(a.release_date || ""));
  return copy;
}

function render() {
  let list = showFavsOnly ? movies.filter((m) => favs.has(m.id)) : movies;
  list = sortedList(list);

  if (!list.length) {
    grid.innerHTML = `<p class="status">${showFavsOnly ? "No favorites yet. Hit ♥ on a movie." : "No movies found."}</p>`;
    return;
  }

  grid.innerHTML = "";
  list.forEach((m, i) => grid.appendChild(createCard(m, i)));
}

function createCard(m, i) {
  const card = document.createElement("article");
  card.className = "card";
  card.style.animationDelay = `${Math.min(i, 20) * 40}ms`;

  const poster = m.poster_path ? `${IMG}w500${m.poster_path}` : "";
  const rating = Number(m.vote_average || 0).toFixed(1);
  const year = (m.release_date || "").slice(0, 4) || "—";
  const overview = escapeHtml(m.overview || "No overview available.").slice(0, 140);

  card.innerHTML = `
    <div class="poster ${poster ? "" : "no-poster"}">
      ${poster
        ? `<img loading="lazy" src="${poster}" alt="${escapeHtml(m.title)}">`
        : `<span>${escapeHtml(m.title)}</span>`}
      <span class="rating">★ ${rating}</span>
      <button class="fav ${favs.has(m.id) ? "on" : ""}" type="button" aria-label="Toggle favorite">♥</button>
      <div class="overlay">${overview}…</div>
    </div>
    <h3>${escapeHtml(m.title)}</h3>
    <small>${year}</small>
  `;

  card.querySelector(".fav").addEventListener("click", (e) => {
    e.stopPropagation();
    toggleFav(m.id, e.currentTarget);
  });
  card.querySelector(".poster").addEventListener("click", () => openModal(m));

  enableTilt(card);
  return card;
}

/* ---------- 3D tilt + glare ---------- */
function enableTilt(card) {
  const poster = card.querySelector(".poster");
  card.addEventListener("mousemove", (e) => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(900px) rotateY(${x * 16}deg) rotateX(${-y * 16}deg) translateY(-6px)`;
    poster.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
    poster.style.setProperty("--my", `${(y + 0.5) * 100}%`);
  });
  card.addEventListener("mouseleave", () => (card.style.transform = ""));
}

/* ---------- Favorites ---------- */
function toggleFav(id, btn) {
  favs.has(id) ? favs.delete(id) : favs.add(id);
  btn.classList.toggle("on", favs.has(id));
  localStorage.setItem("favs", JSON.stringify([...favs]));
  if (showFavsOnly) render();
}

favBtn.addEventListener("click", () => {
  showFavsOnly = !showFavsOnly;
  favBtn.classList.toggle("active", showFavsOnly);
  render();
});

/* ---------- Modal ---------- */
function openModal(m) {
  const backdrop = m.backdrop_path ? `${IMG}w1280${m.backdrop_path}` : "";
  modalBody.innerHTML = `
    <div class="modal-hero" style="background-image:url('${backdrop}')"></div>
    <div class="modal-info">
      <h2>${escapeHtml(m.title)}</h2>
      <p class="meta">★ ${Number(m.vote_average || 0).toFixed(1)} · ${escapeHtml(m.release_date || "Unknown date")}</p>
      <p>${escapeHtml(m.overview || "No overview available.")}</p>
    </div>
  `;
  modal.hidden = false;
  document.body.classList.add("no-scroll");
}

function closeModal() {
  modal.hidden = true;
  document.body.classList.remove("no-scroll");
}

modal.addEventListener("click", (e) => {
  if (e.target === modal || e.target.classList.contains("close")) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

/* ---------- Search + sort ---------- */
function runSearch(q) {
  showFavsOnly = false;
  favBtn.classList.remove("active");
  load(q ? `${BASE}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(q)}` : DISCOVER);
}

let debounce;
search.addEventListener("input", () => {
  clearTimeout(debounce);
  debounce = setTimeout(() => runSearch(search.value.trim()), 400);
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  runSearch(search.value.trim());
});

sortSel.addEventListener("change", render);
/* ---------- Start ---------- */
load(DISCOVER);


