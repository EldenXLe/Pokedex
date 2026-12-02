# Pokédex

Pokédex em JavaScript puro que consome a [PokéAPI](https://pokeapi.co): todos os 1025 Pokémon com busca, filtro por tipo, status base, fraquezas, evoluções e versão shiny.

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)

**Demo:** [pokedex-rho-khaki-63.vercel.app](https://pokedex-rho-khaki-63.vercel.app)

![Lista de Pokémon](docs/lista.png)

![Detalhes do Charizard](docs/detalhes.png)

## Funcionalidades

- **Busca instantânea** por nome ou número (`pikachu`, `25`, `#25`).
- **Filtro por tipo**, com os nomes dos tipos em português.
- **Paginação** de 24 em 24, com *skeleton* enquanto carrega.
- Busca e filtro ficam na URL (`?q=char&type=fire`): dá para compartilhar o link, e o botão *Voltar* dos detalhes retorna à mesma lista.
- **Página de detalhes** com:
  - arte oficial e alternância para a versão **shiny**;
  - **grito** do Pokémon;
  - categoria, descrição da Pokédex, altura, peso e habilidades;
  - **status base** em barras, com total;
  - **fraquezas** calculadas a partir dos tipos (2x e 4x);
  - **cadeia de evolução** clicável, incluindo ramificações (Eevee, Wurmple…);
  - navegação para o Pokémon anterior e o próximo.
- Mensagens de carregamento, erro e "nenhum resultado".
- Layout responsivo, acessível por teclado e com `prefers-reduced-motion`.

## O que o projeto demonstra

- Consumo de API REST com `fetch` e `async/await`, com cache das requisições: cada URL é buscada uma só vez.
- Busca e filtro feitos sobre um índice leve (nome + número) obtido em uma única requisição; os detalhes de cada card só são pedidos quando ele vai aparecer.
- Respostas antigas são descartadas quando a busca muda, evitando resultados misturados.
- Conversão da resposta da API para um modelo próprio (`pokemon-model.js`).
- Manipulação do DOM sem framework e CSS com variáveis por tipo.

## Estrutura

```
index.html            # Lista com busca e filtro
details.html          # Detalhes de um Pokémon
assets/
├── js/
│   ├── pokemon-model.js  # Modelo de dados, nomes dos tipos e formatação
│   ├── poke-api.js       # Integração com a PokéAPI, fraquezas e evoluções
│   ├── main.js           # Lista, busca, filtro e paginação
│   └── details.js        # Página de detalhes
└── css/
    ├── global.css        # Base, cabeçalho, botões e cores dos tipos
    ├── pokedex.css       # Lista
    └── pokeDetails.css   # Detalhes
tests/
└── poke-api.test.mjs     # Testes do cálculo de fraquezas e da cadeia de evolução
```

## Como executar

Não precisa de build nem de dependências. Clone o repositório e sirva a pasta com qualquer servidor estático:

```bash
git clone https://github.com/EldenXLe/Pokedex.git
cd Pokedex
npx serve .
```

Testes (Node 18+):

```bash
node --test tests/poke-api.test.mjs
```

> As descrições e categorias vêm em inglês porque a PokéAPI não tem textos em português.

Projeto iniciado no bootcamp Fullstack da DIO.
