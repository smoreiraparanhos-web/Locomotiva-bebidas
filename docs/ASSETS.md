# Biblioteca de imagens

## Originais

As 35 fotos recebidas em `img-bebidas-locomotiva.zip` estão em `assets/originals/`, por categoria, conferidas byte a byte com o ZIP. O site usa recortes delas, nunca os originais inteiros.

| Pasta | Arquivos | No site |
|---|---|---|
| `cervejas/` | 13 | 5 no balcão, e a Polar também na foto da mesa |
| `whiskies/` | 5 | 1 |
| `vodkas/`, `gins/`, `licores/` | 14 | 0 |
| `narguiles/` | 3 | 2 |

O site mostra só fotos em que a garrafa aparece inteira. Muitas das outras já vieram cortadas na captura do Instagram.

Todas são capturas de tela de stories: trazem a interface do Instagram, preços antigos e, em alguns casos, nome de usuário. Por isso só o produto foi recortado. Os nomes de arquivo originais têm erros de grafia (`beerfeater`, `passaport`, `tanquery`), corrigidos no site e preservados aqui.

**Fora do site:** `narguile-completo.png` mostra caixas de essência com a tarja "este produto causa câncer". A lei 9.294/96 restringe propaganda de produtos de tabaco, então a publicação depende de orientação para a loja.

Não havia arte de campanha separada no ZIP. Por isso não existe pasta de campanhas; crie `assets/images/campaigns/` com a primeira.

## Imagens do site

| Pasta | Conteúdo | Formato |
|---|---|---|
| `bar/` | Seis recortes de 480 × 720, base embaixo | WebP com transparência |
| `photos/` | Mesa de sinuca e narguilés: cortes das originais, sem filtro nem ampliação | WebP |
| `branding/` | Imagem de compartilhamento | JPG 1200 × 630 |

## Refazer

Recortes (precisa de Python com `onnxruntime`, `numpy` e `pillow`, e do modelo [BiRefNet](https://github.com/danielgatis/rembg/releases/tag/v0.0.0), de 930 MB):

```bash
python tools/assets/cutout.py BiRefNet-general-epoch_244.onnx /tmp/recortes
```

```bash
python tools/assets/export.py /tmp/recortes
```

Fotos da mesa e do narguilé (precisa do ImageMagick):

```bash
bash tools/assets/crops.sh
```

## O que melhoraria mais o site

Fotos do lugar: salão, mesa de sinuca, neon, fachada e a turma, com autorização de quem aparece. As atuais têm cerca de 480 px de largura e nenhuma mostra o salão inteiro. Também falta o logotipo em arquivo.
