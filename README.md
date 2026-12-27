# Planejamento Q1 2027 · Aquisição CC

Site estático com o planejamento estratégico do primeiro trimestre de 2027 das operações de aquisição de leads de cartão de crédito (JN US CC, JN DE CC, MG BR CC e JN AU CC).

Publicado pelo GitHub Pages a partir da branch `main` (pasta raiz). Não há etapa de build.

## Estrutura

```
index.html              página
assets/css/style.css    estilos (paleta e tipografia do brand guidebook)
assets/js/data.js       números do planejamento (edite aqui)
assets/js/app.js        cálculos e renderização
assets/img/             favicon SVG e ícone para iOS
favicon.ico             favicon padrão (16, 32 e 48 px)
.nojekyll               publica os arquivos como estão, sem Jekyll
```

## Atualizar o planejamento

Edite `assets/js/data.js`: números e textos saem desse arquivo, e totais, cenários e limites são calculados.

Ao mudar `app.js`, `data.js` ou `style.css`, aumente o `?v=` das três referências em `index.html`, para o navegador não misturar versões em cache.
