"""De onde vem cada foto do catálogo.

SOURCES: id do produto -> (arquivo em assets/originals, área do produto na foto, formato)
A área é (esquerda, topo, direita, base) em fração da imagem e deixa de fora os textos
e preços escritos nos stories.
"""
SOURCES = {
    'polar-litro': ('cervejas/polar-litro.png', (.28, .22, .74, 1), 'litro'),
    'polar-latao': ('cervejas/polar-latão.png', (.22, .36, .72, 1), 'latao'),
    'brahma-litro': ('cervejas/brahma-litro.png', (.28, .13, .76, 1), 'litro'),
    'brahma-latao': ('cervejas/brahma-latao.png', (.22, .36, .72, 1), 'latao'),
    'original-litro': ('cervejas/original-litro.png', (.26, .04, .74, 1), 'litro'),
    'original-latao': ('cervejas/original-latao.png', (.18, .42, .68, 1), 'latao'),
    'budweiser-litro': ('cervejas/budweiser-litro.png', (.22, .18, .70, 1), 'litro'),
    'budweiser-latao': ('cervejas/budweiser-latao.png', (.28, .42, .75, 1), 'latao'),
    'skol-latao': ('cervejas/skol-latao.png', (.26, .37, .76, 1), 'latao'),
    'schin-latao': ('cervejas/schin-latao.png', (.26, .44, .74, 1), 'latao'),
    'stella-artois': ('cervejas/stella-artois-ln.png', (.22, .24, .68, 1), 'longneck'),
    'sol': ('cervejas/sol-ln.png', (.28, .25, .72, 1), 'longneck'),
    'corona-cero': ('cervejas/corona-cero-ln.png', (.28, .15, .72, 1), 'longneck'),
    'ballantines-12': ('whiskies/ballantines-escuro.png', (.26, .30, .72, .97), 'garrafa'),
    'black-label': ('whiskies/black-label-litro.png', (.28, .26, .72, 1), 'garrafa'),
    'buchanans-12': ('whiskies/buchanans.png', (.33, .55, .66, .955), 'garrafa-baixa'),
    'passport-selection': ('whiskies/passaport.png', (.22, .47, .56, 1), 'garrafa'),
    'natu-nobilis': ('whiskies/natu-nobilis.png', (.04, .45, .42, 1), 'garrafa'),
    'smirnoff': ('vodkas/smirnoff.png', (.05, .34, .44, 1), 'garrafa'),
    'ciroc-snap-frost': ('vodkas/ciroc.png', (0, .29, .30, 1), 'garrafa-alta'),
    'ciroc-red-berry': ('vodkas/ciroc-red-berry.png', (.08, .37, .42, 1), 'garrafa-alta'),
    'skyy-infusions-cherry': ('vodkas/skyy-vodka.png', (0, .27, .38, 1), 'garrafa-alta'),
    'natasha': ('vodkas/natasha-vodka.png', (.04, .24, .44, 1), 'garrafa-alta'),
    'intencion-vodka': ('vodkas/intencion-vodka.png', (0, .32, .38, 1), 'garrafa-alta'),
    'tanqueray-london-dry': ('gins/tanquery.png', (.02, .39, .44, 1), 'garrafa'),
    'tanqueray-malacca': ('gins/tanquery-malaca.png', (0, .37, .44, 1), 'garrafa'),
    'beefeater': ('gins/beerfeater.png', (.08, .35, .47, 1), 'garrafa'),
    'rocks': ('gins/gin rocks.png', (0, .36, .45, 1), 'garrafa'),
    'intencion-london-dry': ('gins/intencion-long-dry-gin.png', (0, .40, .38, 1), 'garrafa-alta'),
    'intencion-melancia': ('gins/intencion-melancia.png', (0, .40, .38, 1), 'garrafa-alta'),
    'licor-43': ('licores/licor43-licor.png', (.04, .36, .44, 1), 'garrafa'),
    'ballena': ('licores/ballena.png', (0, .38, .45, 1), 'garrafa'),
}

# Altura do produto no quadro de 720 px: mantém a proporção real entre lata, long neck e litro.
HEIGHTS = {'latao': 440, 'longneck': 560, 'garrafa-baixa': 520, 'garrafa': 590, 'garrafa-alta': 620, 'litro': 675}

# Ambiente: recortes das mesmas fotos, sem a interface do Instagram nem preços.
GALLERY = {
    'sinuca-polar': ('cervejas/polar-latão.png', (0, .272, 1, 1)),
    'sinuca-skol': ('cervejas/skol-latao.png', (0, .312, 1, 1)),
    'neon-ballantines': ('whiskies/ballantines-escuro.png', (.126, .484, 1, 1)),
    'narguile-vermelho': ('narguiles/narguile-vermelho.png', (0, .101, 1, 1)),
    'narguile-roxo': ('narguiles/narguile-roxo.png', (0, .122, 1, 1)),
}
