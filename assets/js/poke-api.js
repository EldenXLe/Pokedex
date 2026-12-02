const API_URL = 'https://pokeapi.co/api/v2';
const MAX_ID = 1025; // última espécie da 9ª geração; ids acima disso são formas alternativas
const pokeApi = {};
const requestCache = new Map();

// Cada URL é buscada uma única vez por página; erros saem do cache para permitir nova tentativa.
function fetchJson(url) {
    if (!requestCache.has(url)) {
        const request = fetch(url)
            .then((response) => {
                if (!response.ok) throw new Error(`HTTP ${response.status} em ${url}`);
                return response.json();
            })
            .catch((error) => {
                requestCache.delete(url);
                throw error;
            });
        requestCache.set(url, request);
    }
    return requestCache.get(url);
}

function idFromUrl(url) {
    return Number(url.split('/').filter(Boolean).pop());
}

function convertPokeApiDetailToPokemon(pokeDetail) {
    const pokemon = new Pokemon();
    const artwork = pokeDetail.sprites.other['official-artwork'];

    pokemon.number = pokeDetail.id;
    pokemon.name = pokeDetail.name;
    pokemon.types = pokeDetail.types.map((typeSlot) => typeSlot.type.name);
    [pokemon.type] = pokemon.types;
    pokemon.photo = artwork.front_default || pokeDetail.sprites.front_default;
    pokemon.shinyPhoto = artwork.front_shiny || pokeDetail.sprites.front_shiny;
    pokemon.cry = pokeDetail.cries?.latest || pokeDetail.cries?.legacy;
    pokemon.height = pokeDetail.height / 10;
    pokemon.weight = pokeDetail.weight / 10;
    pokemon.abilities = pokeDetail.abilities.map((slot) => slot.ability.name);
    pokemon.stats = pokeDetail.stats.map((slot) => ({ name: slot.stat.name, value: slot.base_stat }));

    return pokemon;
}

// Agrupa a cadeia por estágio, mantendo ramificações (ex.: Eevee -> 8 evoluções).
function chainStages(node, depth = 0, stages = []) {
    (stages[depth] ||= []).push({ name: node.species.name, id: idFromUrl(node.species.url) });
    node.evolves_to.forEach((next) => chainStages(next, depth + 1, stages));
    return stages;
}

// Multiplica o dano recebido de cada tipo atacante e devolve só os que causam mais que 1x.
function calcWeaknesses(typesData) {
    const multipliers = {};
    const apply = (list, factor) => list.forEach(({ name }) => {
        multipliers[name] = (multipliers[name] ?? 1) * factor;
    });

    typesData.forEach(({ damage_relations: relations }) => {
        apply(relations.double_damage_from, 2);
        apply(relations.half_damage_from, 0.5);
        apply(relations.no_damage_from, 0);
    });

    return Object.entries(multipliers)
        .filter(([, multiplier]) => multiplier > 1)
        .sort((a, b) => b[1] - a[1])
        .map(([type, multiplier]) => ({ type, multiplier }));
}

function pickEnglish(entries) {
    return entries.find((entry) => entry.language.name === 'en');
}

// Índice leve (nome + número) de todos os Pokémon: uma única requisição alimenta busca e paginação.
pokeApi.getIndex = () =>
    fetchJson(`${API_URL}/pokemon?limit=${MAX_ID}`)
        .then((body) => body.results.map(({ name, url }) => ({ name, id: idFromUrl(url) })));

pokeApi.getIndexByType = (type) =>
    fetchJson(`${API_URL}/type/${type}`)
        .then((body) => body.pokemon
            .map(({ pokemon }) => ({ name: pokemon.name, id: idFromUrl(pokemon.url) }))
            .filter(({ id }) => id <= MAX_ID));

pokeApi.getPokemon = (idOrName) =>
    fetchJson(`${API_URL}/pokemon/${idOrName}`).then(convertPokeApiDetailToPokemon);

pokeApi.getPokemonDetails = async (idOrName) => {
    const pokeDetail = await fetchJson(`${API_URL}/pokemon/${idOrName}`);
    const pokemon = convertPokeApiDetailToPokemon(pokeDetail);

    const [species, typesData] = await Promise.all([
        fetchJson(pokeDetail.species.url),
        Promise.all(pokemon.types.map((type) => fetchJson(`${API_URL}/type/${type}`))),
    ]);
    const evolution = await fetchJson(species.evolution_chain.url);

    pokemon.genus = pickEnglish(species.genera)?.genus ?? '';
    pokemon.description = (pickEnglish(species.flavor_text_entries)?.flavor_text ?? '').replace(/\s+/g, ' ');
    pokemon.evolutions = chainStages(evolution.chain);
    pokemon.weaknesses = calcWeaknesses(typesData);

    return pokemon;
};
