# Biblioteca de imagens

## Originais

As 35 fotos recebidas em `img-bebidas-locomotiva.zip` estão em `assets/originals/`, por categoria, conferidas byte a byte com o ZIP. O site usa recortes delas, nunca os originais inteiros.

| Pasta | Arquivos | No site |
|---|---|---|
| `cervejas/` | 13 | 13 |
| `whiskies/` | 5 | 5 |
| `vodkas/` | 6 | 6 |
| `gins/` | 6 | 6 |
| `licores/` | 2 | 2 |
| `narguiles/` | 3 | 2 |

Todas são capturas de tela de stories: trazem a interface do Instagram, preços antigos e, em alguns casos, nome de usuário. Por isso só o produto foi recortado. Os nomes de arquivo originais têm erros de grafia (`beerfeater`, `passaport`, `tanquery`), corrigidos no site e preservados aqui.

**Fora do site:** `narguile-completo.png` mostra caixas de essência com a tarja "este produto causa câncer". A lei 9.294/96 restringe propaganda de produtos de tabaco, então a publicação depende de orientação para a loja.

Não havia arte de campanha separada no ZIP. Por isso não existe pasta de campanhas; crie `assets/images/campaigns/` com a primeira.

## Volumes

Só entrou volume legível no rótulo fotografado. Faltam: Antarctica Original latão, Schin, Stella Artois, Corona Cero, Ballantine's, Black Label, Buchanan's, Natu Nobilis, Smirnoff, as duas Cîroc, Skyy, as três Intencion, Tanqueray Malacca e Licor 43.

## Imagens do site

| Pasta | Conteúdo | Formato |
|---|---|---|
| `products/<categoria>/` | Recortes em quadro único de 480 × 720, base embaixo, tamanho proporcional entre lata, long neck e garrafa | WebP com transparência |
| `photos/` | Abertura, seção da loja e galeria: cortes das fotos originais, sem filtro nem ampliação | WebP |
| `branding/` | Imagem de compartilhamento | JPG 1200 × 630 |

A luz roxa nas garrafas é a do ambiente na hora da foto. Não foi corrigida para não alterar a cor de rótulos e bebidas.

## Refazer

Recortes (precisa de Python com `onnxruntime`, `numpy` e `pillow`, e do modelo [BiRefNet](https://github.com/danielgatis/rembg/releases/tag/v0.0.0), de 930 MB):

```bash
python tools/assets/cutout.py BiRefNet-general-epoch_244.onnx /tmp/recortes
```

```bash
python tools/assets/export.py /tmp/recortes
```

Fotos da abertura e da galeria (precisa do ImageMagick):

```bash
bash tools/assets/crops.sh
```

## O que melhoraria mais o site

As fotos têm cerca de 480 px de largura e nenhuma mostra a fachada ou o salão. Uma foto da fachada e uma do interior, na horizontal, com 2400 px ou mais, permitiriam uma abertura em tela cheia. Também faltam o logotipo em arquivo e fotos de refrigerantes, energéticos e águas.
