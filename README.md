# Maronez | Seja Nask

Site do tatuador Maronez (freehand, Porto Alegre). HTML, CSS e JS puros, sem build.

## Estrutura

```
index.html            home: hero, portfólio, artista, localização, CTA
portfolio.html        grade com filtros (freehand / ignorant / curada) e lightbox
freehand.html         página do estilo freehand (destaques, comparação com ignorant, sessão, FAQ)
loja.html             camiseta e bandeira, checkout na loja parceira
sala.html             sala de espera: Kick Buttowski na TV, playlist, vlogs
orcamento.html        formulário que monta a mensagem e abre o WhatsApp
cuidados.html         guia de cura (texto padrão, o Maronez revisa)
404.html              página de erro no padrão do site
css/style.css         tokens, componentes, animações, responsivo
js/main.js            menu, reveal, filtros, lightbox, embeds, FAQ, orçamento
assets/img/           logo, favicon, og; loja/, portfolio/ e freehand/ com as fotos otimizadas
assets/fonts/         StreetTech (soltar o arquivo aqui)
assets/brand/         arquivos de origem (logo, PNG dos produtos, zip das fotos)
```

## Rodar local

```
python -m http.server 8765
```

Abrir http://localhost:8765. O embed do YouTube não funciona abrindo o HTML direto do disco.

## Antes de publicar

### Foto de referência junto com o orçamento

O link do WhatsApp só carrega texto. Para a foto ir dentro da mensagem, crie um preset
de upload *unsigned* no Cloudinary (plano gratuito) e preencha em `js/main.js`:

```js
cloudinaryCloud: "seu-cloud-name",
cloudinaryPreset: "nome-do-preset",
```

No preset, restrinja a `image/*`, defina uma pasta e um tamanho máximo. Com os campos
vazios o site segue funcionando: abre a conversa e copia a foto para colar no chat.

Buscar `CONFIRMAR` nos arquivos: fonte StreetTech, número do WhatsApp (`js/main.js`), fotos,
links e preços da loja, endereço e horário, agenda de guest spots, sinal, domínio.

## Disponíveis (/disponiveis)
- Folhas originais em `assets/brand/disponiveis-originais/` (fora do git). Fluxo:
  1. `python tools/disponiveis_cortes.py <pasta-originais> <pasta>/recortes` separa cada arte (caixas na lista P).
  2. `python tools/disponiveis_limpa.py <pasta>/recortes <pasta>/final` faz o acabamento: cores separadas, borda alisada (supersample 2x), sem pontinhos.
  3. Exportar os WebP de `assets/img/disponiveis/` e rodar `python tools/gera_disponiveis.py` (monta o HTML).
- Provador 3D: LRGZ Manequim (`clientes/maronez.json`, bloco `provador`); os tribais dos mockups têm `trava` (local fixo no corpo).

## Painel de edição (/admin)
- maronez.com.br/admin: editor do LRGZ Hub (login com código de 6 dígitos no e-mail; config no KV `ed:site:maronez`, repo no token "LRGZ Editor").
- O que aparece no painel é o que está marcado no HTML: `data-ed-secao` (bloco), `data-ed` (texto ou foto), `data-ed-lista` (itens que dá para incluir, tirar e reordenar), `data-ed-escolha` (categoria do portfólio), `data-ed-livre` (desenho sem recorte).
- Portfólio: nome e região de cada peça ficam em `span.sr-only` dentro do cartão; o main.js monta a janela ampliada com eles e com a categoria (`data-cat`).
- Disponíveis: nome no `span.sr-only`, imagem grande no `data-full` da `<img>`, número = posição na grade.
- Ao editar à mão, manter as marcações. ATENÇÃO: `tools/gera_disponiveis.py` reescreve o disponiveis.html sem as marcações e desfaz o que foi editado no painel; rodar só ajustando o modelo antes.
