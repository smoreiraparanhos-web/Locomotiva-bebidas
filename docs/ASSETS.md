# Biblioteca de imagens

## Originais

As 35 fotos recebidas em `img-bebidas-locomotiva.zip` estão em `assets/originals/`, por categoria, conferidas byte a byte com o ZIP. O site usa recortes delas, nunca os originais inteiros.

| Pasta | Arquivos | No site |
|---|---|---|
| `cervejas/` | 13 | 13 |
| `whiskies/`, `vodkas/`, `gins/`, `licores/` | 19 | 19 |
| `narguiles/` | 3 | 2 |

O site mostra só fotos em que a garrafa aparece inteira. Muitas das outras já vieram cortadas na captura do Instagram.

Todas são capturas de tela de stories: trazem a interface do Instagram, preços antigos e, em alguns casos, nome de usuário. Por isso só o produto foi recortado. Os nomes de arquivo originais têm erros de grafia (`beerfeater`, `passaport`, `tanquery`), corrigidos no site e preservados aqui.

**Fora do site:** `narguile-completo.png` mostra caixas de essência com a tarja "este produto causa câncer". A lei 9.294/96 restringe propaganda de produtos de tabaco, então a publicação depende de orientação para a loja.

Não havia arte de campanha separada no ZIP. Por isso não existe pasta de campanhas; crie `assets/images/campaigns/` com a primeira.

## Imagens do site

| Pasta | Conteúdo | Formato |
|---|---|---|
| `photos/` | Mesa de sinuca, narguilé, doses no balcão e kit (as duas últimas enviadas pelo dono, em `originals/loja/`): cortes das originais, sem filtro nem ampliação | WebP |
| `bebidas/` | 32 recortes de 720 px de altura, sem sobra lateral, base embaixo | WebP com transparência |
| `servir/` | 60 quadros da garrafa que abre e enche o copo: garrafa em foto, copo e cerveja em 3D | WebP 600 × 900 |
| `copos/` | Copos em 3D, criados para o site; não são fotos da loja | WebP |
| `branding/` | Imagem de compartilhamento | JPG 1200 × 630 |

## Refazer

Fotos (precisa do ImageMagick):

```bash
bash tools/assets/crops.sh
```

Os recortes das bebidas saem de `cutout.py` e `export.py`.

Copos (precisa de Python e `pip install bpy pillow numpy`; cada cena leva alguns minutos):

```bash
python tools/assets/servir.py 0,1,2 60 660 920 20 pasta   # quadros da cena
python tools/assets/servir_export.py pasta
python tools/assets/copos.py cerveja 900 1040 120 pasta/cerveja.png
```

```bash
python tools/assets/copos_export.py pasta
```

## O que melhoraria mais o site

Fotos do lugar: salão, mesa de sinuca, neon, fachada e a turma, com autorização de quem aparece. As atuais têm cerca de 480 px de largura e nenhuma mostra o salão inteiro. Também falta o logotipo em arquivo.
