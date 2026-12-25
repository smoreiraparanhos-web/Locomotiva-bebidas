# Publicação

## GitHub Pages

O site é servido da branch `main`, pasta raiz (Settings > Pages). Cada merge publica em um ou dois minutos. O cache dura cerca de 10 minutos: confira em aba anônima.

`.nojekyll` desliga o processamento do Jekyll, que aqui não serve para nada.

## Ao trocar para domínio próprio

1. Configure o domínio em Settings > Pages.
2. Troque `https://smoreiraparanhos-web.github.io/Locomotiva-bebidas/` pelo novo endereço em `index.html`, `sitemap.xml` e `robots.txt`.
3. Em `404.html`, troque o `<base href>` para `/`.

Vale a pena: hoje o `robots.txt` fica em uma subpasta, e buscadores só leem o da raiz do domínio. Um domínio próprio também pesa mais na busca local.

## Aparecer no Google em Eldorado do Sul

O site ajuda, mas na busca local quem decide é o Perfil da Empresa. Em ordem de efeito:

1. **Google Business Profile**: criar ou reivindicar, categoria "Loja de bebidas", mesmo nome, endereço e telefone do site, horário real e fotos da fachada. Pôr o endereço do site no perfil.
2. **Avaliações**: pedir a clientes de verdade, com o link do perfil. Só depois faz sentido mostrar avaliações no site.
3. **Search Console**: cadastrar o endereço e enviar `sitemap.xml` à mão (por causa da subpasta).
4. **Instagram**: pôr o endereço do site na bio.
5. **Horário no site**: ao mudar, atualizar `data/store.js`, a tabela e o JSON-LD do `index.html`, e a ficha no Google. `npm test` acusa se os três primeiros não baterem.
