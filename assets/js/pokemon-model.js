class Pokemon {
    number;
    name;
    type;
    types = [];
    photo;
    shinyPhoto;
    cry;
    height;
    weight;
    abilities = [];
    stats = [];
}

const TYPE_LABELS = {
    normal: 'Normal', fire: 'Fogo', water: 'Água', electric: 'Elétrico',
    grass: 'Planta', ice: 'Gelo', fighting: 'Lutador', poison: 'Venenoso',
    ground: 'Terrestre', flying: 'Voador', psychic: 'Psíquico', bug: 'Inseto',
    rock: 'Pedra', ghost: 'Fantasma', dragon: 'Dragão', dark: 'Sombrio',
    steel: 'Aço', fairy: 'Fada',
};

const STAT_LABELS = {
    hp: 'HP', attack: 'Ataque', defense: 'Defesa',
    'special-attack': 'Ataque Esp.', 'special-defense': 'Defesa Esp.', speed: 'Velocidade',
};

const formatNumber = (id) => `#${String(id).padStart(4, '0')}`;
const formatName = (name) => name.replace(/-/g, ' ');
const typeBadge = (type, extra = '') =>
    `<li class="type type-${type} ${extra}">${TYPE_LABELS[type] ?? type}</li>`;
