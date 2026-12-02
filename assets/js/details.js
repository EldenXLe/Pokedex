const $ = (id) => document.getElementById(id);
const artworkUrl = (id) =>
    `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

const params = new URLSearchParams(location.search);
const idOrName = (params.get('id') || params.get('name') || '').trim().toLowerCase();

// Volta para a lista com a mesma busca/filtro, quando veio de lá.
const referrer = document.referrer;
if (referrer && new URL(referrer).origin === location.origin && !referrer.includes('details.html')) {
    document.querySelector('.back').href = referrer;
}

function renderStats(stats) {
    const total = stats.reduce((sum, stat) => sum + stat.value, 0);
    const row = (label, value, max, extra = '') => `
        <li class="stat ${extra}">
            <span>${label}</span>
            <strong>${value}</strong>
            <span class="bar"><i style="--value: ${Math.min(100, (value / max) * 100)}%"></i></span>
        </li>`;

    return stats.map(({ name, value }) => row(STAT_LABELS[name] ?? name, value, 255)).join('')
        + row('Total', total, 780, 'total');
}

function renderEvolutions(stages, currentId) {
    if (stages.length === 1 && stages[0].length === 1) {
        return '<p class="muted">Este Pokémon não evolui.</p>';
    }
    return stages.map((stage) => `
        <div class="stage">
            ${stage.map(({ name, id }) => `
                <a class="evo" href="details.html?id=${id}" ${id === currentId ? 'aria-current="page"' : ''}>
                    <img src="${artworkUrl(id)}" alt="" width="72" height="72" loading="lazy">
                    ${formatName(name)}
                    <small>${formatNumber(id)}</small>
                </a>`).join('')}
        </div>`).join('<span class="stage-arrow" aria-hidden="true">&rarr;</span>');
}

async function renderNav(id) {
    if (id > MAX_ID) return; // formas alternativas não têm vizinhos sequenciais
    const neighbours = [id - 1, id + 1].filter((n) => n >= 1 && n <= MAX_ID);
    const pokemons = await Promise.all(neighbours.map((n) => pokeApi.getPokemon(n).catch(() => null)));
    $('nav').innerHTML = pokemons.filter(Boolean).map((pokemon) => `
        <a class="${pokemon.number < id ? 'prev' : 'next'}" href="details.html?id=${pokemon.number}">
            ${pokemon.number < id ? '&larr; ' : ''}${formatNumber(pokemon.number)} ${formatName(pokemon.name)}${pokemon.number > id ? ' &rarr;' : ''}
        </a>`).join('');
}

function render(pokemon) {
    const name = formatName(pokemon.name);
    document.title = `${name.replace(/^./, (c) => c.toUpperCase())} ${formatNumber(pokemon.number)} | Pokédex`;

    const details = $('details');
    details.className = `details type-${pokemon.type}`;

    $('name').textContent = name;
    $('number').textContent = formatNumber(pokemon.number);
    $('types').innerHTML = pokemon.types.map((type) => typeBadge(type)).join('');

    const photo = $('photo');
    photo.src = pokemon.photo;
    photo.alt = name;

    $('genus').textContent = pokemon.genus;
    $('description').textContent = pokemon.description;
    $('height').textContent = `${pokemon.height.toLocaleString('pt-BR')} m`;
    $('weight').textContent = `${pokemon.weight.toLocaleString('pt-BR')} kg`;
    $('abilities').textContent = pokemon.abilities.map(formatName).join(', ');
    $('stats').innerHTML = renderStats(pokemon.stats);
    $('weaknesses').innerHTML = pokemon.weaknesses
        .map(({ type, multiplier }) =>
            `<li class="type solid type-${type}">${TYPE_LABELS[type]} <small>${multiplier}x</small></li>`)
        .join('');
    $('evolutions').innerHTML = renderEvolutions(pokemon.evolutions, pokemon.number);

    const shinyButton = $('shinyButton');
    shinyButton.hidden = !pokemon.shinyPhoto;
    shinyButton.addEventListener('click', () => {
        const shiny = shinyButton.getAttribute('aria-pressed') !== 'true';
        shinyButton.setAttribute('aria-pressed', shiny);
        photo.src = shiny ? pokemon.shinyPhoto : pokemon.photo;
    });

    const cryButton = $('cryButton');
    cryButton.hidden = !pokemon.cry;
    cryButton.addEventListener('click', () => {
        const audio = new Audio(pokemon.cry);
        audio.volume = 0.4;
        audio.play().catch(() => { cryButton.hidden = true; }); // navegador sem suporte a .ogg
    });

    $('status').textContent = '';
    details.hidden = false;
    renderNav(pokemon.number);
}

if (!idOrName) {
    location.replace('index.html');
} else {
    pokeApi.getPokemonDetails(encodeURIComponent(idOrName))
        .then(render)
        .catch((error) => {
            console.error(error);
            $('status').innerHTML = `Não encontramos esse Pokémon. <a href="index.html">Voltar para a Pokédex</a>`;
        });
}
