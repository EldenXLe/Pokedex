# Pokédex

Catálogo de Pokémon em JavaScript puro que consome a [PokéAPI](https://pokeapi.co): lista paginada, cores por tipo e página de detalhes com atributos e cadeia de evolução.

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)

**Demo:** [pokedex-rho-khaki-63.vercel.app](https://pokedex-rho-khaki-63.vercel.app)

![Lista de Pokémon](docs/lista.png)

## Funcionalidades

- **Listagem paginada:** carrega 12 Pokémon por vez, com o botão *Load more*.
- **Cards coloridos pelo tipo principal**, com número, nome, tipos e ilustração.
- **Página de detalhes:** espécie, altura, peso, habilidades e cadeia de evolução, obtida em uma segunda chamada à API.
- Layout responsivo, *mobile-first*.

## O que o projeto demonstra

- Consumo de API REST com `fetch` e Promises encadeadas (lista → detalhes de cada item → espécie → evolução).
- Conversão da resposta da API para um modelo próprio (`pokemon-model.js`).
- Manipulação do DOM sem framework.

## Estrutura

```
index.html            # Lista
details.html          # Detalhes de um Pokémon
assets/
├── js/
│   ├── poke-api.js       # Integração com a PokéAPI
│   ├── pokemon-model.js  # Modelo de dados
│   ├── main.js           # Renderização e paginação da lista
│   └── details.js        # Renderização dos detalhes
└── css/                  # Estilos globais, da lista e dos detalhes
```

## Como executar

Não precisa de build nem de dependências. Clone o repositório e abra o `index.html` com um servidor estático, por exemplo:

```bash
git clone https://github.com/EldenXLe/Pokedex.git
cd Pokedex
npx serve .
```

Projeto iniciado no bootcamp Fullstack da DIO.
