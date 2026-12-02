const PAGE_SIZE = 24;

const pokemonList = document.getElementById('pokemonList');
const loadMoreButton = document.getElementById('loadMoreButton');
const searchInput = document.getElementById('search');
const typeFilter = document.getElementById('typeFilter');
const statusText = document.getElementById('status');
const countText = document.getElementById('count');

const params = new URLSearchParams(location.search);
const state = { query: params.get('q') ?? '', type: params.get('type') ?? '' };
if (!(state.type in TYPE_LABELS)) state.type = '';

let results = []; // índice já filtrado
let shown = 0;
let generation = 0; // descarta respostas de uma busca antiga que chegam depois da nova

function pokemonCard(pokemon) {
    return `
        <li>
            <a class="pokemon type-${pokemon.type}" href="details.html?id=${pokemon.number}">
                <div>
                    <h2 class="name">${formatName(pokemon.name)}</h2>
                    <ul class="types">${pokemon.types.map((type) => typeBadge(type)).join('')}</ul>
                </div>
                <img src="${pokemon.photo}" alt="${formatName(pokemon.name)}" width="96" height="96" loading="lazy">
                <span class="number">${formatNumber(pokemon.number)}</span>
            </a>
        </li>`;
}

function matches(query) {
    const term = query.trim().toLowerCase().replace(/^#/, '');
    if (!term) return () => true;
    if (/^\d+$/.test(term)) return ({ id }) => id === Number(term);
    return ({ name }) => name.includes(term.replace(/\s+/g, '-'));
}

async function loadMore() {
    const current = generation;
    const batch = results.slice(shown, shown + PAGE_SIZE);
    loadMoreButton.hidden = true;
    statusText.textContent = '';
    pokemonList.insertAdjacentHTML('beforeend', '<li class="skeleton"></li>'.repeat(batch.length));

    try {
        const pokemons = await Promise.all(batch.map(({ id }) => pokeApi.getPokemon(id)));
        if (current !== generation) return;
        pokemonList.querySelectorAll('.skeleton').forEach((item) => item.remove());
        pokemonList.insertAdjacentHTML('beforeend', pokemons.map(pokemonCard).join(''));
        shown += batch.length;
        loadMoreButton.hidden = shown >= results.length;
    } catch (error) {
        if (current !== generation) return;
        console.error(error);
        pokemonList.querySelectorAll('.skeleton').forEach((item) => item.remove());
        statusText.textContent = 'Não foi possível carregar os Pokémon. Verifique sua conexão e tente novamente.';
        loadMoreButton.textContent = 'Tentar novamente';
        loadMoreButton.hidden = false;
    }
}

async function applyFilters() {
    const current = ++generation;
    const url = new URL(location.href);
    ['q', 'type'].forEach((key) => url.searchParams.delete(key));
    if (state.query) url.searchParams.set('q', state.query);
    if (state.type) url.searchParams.set('type', state.type);
    history.replaceState(null, '', url);

    pokemonList.innerHTML = '';
    loadMoreButton.hidden = true;
    loadMoreButton.textContent = 'Carregar mais';
    statusText.textContent = 'Carregando…';
    shown = 0;

    try {
        const index = state.type ? await pokeApi.getIndexByType(state.type) : await pokeApi.getIndex();
        if (current !== generation) return;
        results = index.filter(matches(state.query));
    } catch (error) {
        if (current !== generation) return;
        console.error(error);
        statusText.textContent = 'Não foi possível conectar à PokéAPI. Recarregue a página para tentar de novo.';
        return;
    }

    const label = state.type ? ` do tipo ${TYPE_LABELS[state.type]}` : '';
    countText.textContent = `${results.length} Pokémon${label} ${results.length === 1 ? 'encontrado' : 'encontrados'}.`;

    if (!results.length) {
        statusText.textContent = 'Nenhum Pokémon encontrado. Tente outro nome, número ou tipo.';
        return;
    }
    await loadMore();
}

function renderTypeFilter() {
    const chip = (type, label) => `
        <button class="chip ${type ? `type-${type}` : ''}" data-type="${type}"
            aria-pressed="${state.type === type}">${label}</button>`;

    typeFilter.innerHTML = chip('', 'Todos') +
        Object.entries(TYPE_LABELS).map(([type, label]) => chip(type, label)).join('');
}

typeFilter.addEventListener('click', (event) => {
    const button = event.target.closest('.chip');
    if (!button) return;
    state.type = button.dataset.type;
    typeFilter.querySelectorAll('.chip').forEach((chip) => {
        chip.setAttribute('aria-pressed', chip === button);
    });
    applyFilters();
});

let searchTimer;
searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
        state.query = searchInput.value;
        applyFilters();
    }, 250);
});

loadMoreButton.addEventListener('click', () => {
    loadMoreButton.textContent = 'Carregar mais';
    loadMore();
});

searchInput.value = state.query;
renderTypeFilter();
applyFilters();
