/* Catálogo: a única fonte de produtos do site.

   Campos obrigatórios: id, name, category, format, alt
   Campos opcionais (null = o site não mostra ou mostra "sob consulta"):
     detail   complemento do nome, lido no rótulo
     volume   só quando está legível na embalagem fotografada
     price    número em reais, ex.: 7.5
     promo    texto curto, ex.: 'Leve 3, pague 2'
     featured true = card grande. Mantém a grade fechada: 1 por categoria se ela tiver
              número ímpar de produtos, 2 se tiver número par

   A foto fica em assets/images/products/<category>/<id>.webp */
const product = (data) => ({ detail: null, volume: null, price: null, promo: null, featured: false, ...data });

export const PRODUCTS = [
  // Cervejas
  product({ id: 'polar-litro', name: 'Polar', detail: 'Garrafa', category: 'cervejas', format: 'litro', volume: '1 L', featured: true, alt: 'Garrafa de 1 litro da cerveja Polar, com rótulo verde, vermelho e amarelo' }),
  product({ id: 'polar-latao', name: 'Polar', detail: 'Latão', category: 'cervejas', format: 'latao', volume: '473 ml', alt: 'Latão da cerveja Polar, verde, vermelho e amarelo' }),
  product({ id: 'brahma-litro', name: 'Brahma Chopp', detail: 'Garrafa', category: 'cervejas', format: 'litro', volume: '1 L', alt: 'Garrafa de 1 litro da cerveja Brahma Chopp' }),
  product({ id: 'brahma-latao', name: 'Brahma Chopp', detail: 'Latão', category: 'cervejas', format: 'latao', volume: '473 ml', alt: 'Latão vermelho da cerveja Brahma Chopp' }),
  product({ id: 'original-litro', name: 'Antarctica Original', detail: 'Garrafa', category: 'cervejas', format: 'litro', volume: '1 L', alt: 'Garrafa de 1 litro da cerveja Antarctica Original' }),
  product({ id: 'original-latao', name: 'Antarctica Original', detail: 'Latão', category: 'cervejas', format: 'latao', alt: 'Latão da cerveja Antarctica Original' }),
  product({ id: 'budweiser-litro', name: 'Budweiser', detail: 'Garrafa', category: 'cervejas', format: 'litro', volume: '990 ml', alt: 'Garrafa de 990 ml da cerveja Budweiser' }),
  product({ id: 'budweiser-latao', name: 'Budweiser', detail: 'Latão', category: 'cervejas', format: 'latao', volume: '473 ml', alt: 'Latão branco e vermelho da cerveja Budweiser' }),
  product({ id: 'skol-latao', name: 'Skol', detail: 'Latão', category: 'cervejas', format: 'latao', volume: '473 ml', alt: 'Latão amarelo da cerveja Skol' }),
  product({ id: 'schin-latao', name: 'Schin', detail: 'Latão', category: 'cervejas', format: 'latao', alt: 'Latão da cerveja Schin' }),
  product({ id: 'stella-artois', name: 'Stella Artois', detail: 'Long neck', category: 'cervejas', format: 'longneck', alt: 'Long neck verde da cerveja Stella Artois' }),
  product({ id: 'sol', name: 'Sol', detail: 'Long neck', category: 'cervejas', format: 'longneck', volume: '330 ml', alt: 'Long neck transparente da cerveja Sol' }),
  product({ id: 'corona-cero', name: 'Corona Cero', detail: 'Long neck, sem álcool', category: 'cervejas', format: 'longneck', alt: 'Long neck da Corona Cero, cerveja sem álcool' }),

  // Whiskies
  product({ id: 'ballantines-12', name: 'Ballantine’s 12 anos', detail: 'Blended scotch whisky', category: 'whiskies', format: 'garrafa', featured: true, alt: 'Garrafa de whisky Ballantine’s 12 anos, com rótulo azul-escuro' }),
  product({ id: 'black-label', name: 'Johnnie Walker Black Label', detail: '12 anos, blended scotch whisky', category: 'whiskies', format: 'garrafa', alt: 'Garrafa de whisky Johnnie Walker Black Label 12 anos' }),
  product({ id: 'buchanans-12', name: 'Buchanan’s DeLuxe', detail: '12 anos, blended scotch whisky', category: 'whiskies', format: 'garrafa-baixa', alt: 'Garrafa de whisky Buchanan’s DeLuxe 12 anos' }),
  product({ id: 'passport-selection', name: 'Passport Selection', detail: 'Blended whisky', category: 'whiskies', format: 'garrafa', volume: '1 L', alt: 'Garrafa escura de whisky Passport Selection' }),
  product({ id: 'natu-nobilis', name: 'Natu Nobilis', detail: 'Aperitivo de whisky', category: 'whiskies', format: 'garrafa', alt: 'Garrafa de Natu Nobilis, aperitivo de whisky' }),

  // Vodkas
  product({ id: 'smirnoff', name: 'Smirnoff', detail: 'Nº 21', category: 'vodkas', format: 'garrafa', featured: true, alt: 'Garrafa de vodka Smirnoff Nº 21, com tampa vermelha' }),
  product({ id: 'ciroc-red-berry', name: 'Cîroc Red Berry', category: 'vodkas', format: 'garrafa-alta', featured: true, alt: 'Garrafa alta de vodka Cîroc Red Berry' }),
  product({ id: 'ciroc-snap-frost', name: 'Cîroc Snap Frost', category: 'vodkas', format: 'garrafa-alta', alt: 'Garrafa alta de vodka Cîroc Snap Frost' }),
  product({ id: 'skyy-infusions-cherry', name: 'Skyy Infusions', detail: 'Cherry', category: 'vodkas', format: 'garrafa-alta', alt: 'Garrafa de vodka Skyy Infusions sabor cereja' }),
  product({ id: 'natasha', name: 'Natasha', detail: 'Tridestilada', category: 'vodkas', format: 'garrafa-alta', volume: '900 ml', alt: 'Garrafa de vodka Natasha, com rótulo azul' }),
  product({ id: 'intencion-vodka', name: 'Intencion', detail: 'Vodka', category: 'vodkas', format: 'garrafa-alta', alt: 'Garrafa branca de vodka Intencion' }),

  // Gins
  product({ id: 'tanqueray-london-dry', name: 'Tanqueray London Dry', category: 'gins', format: 'garrafa', volume: '750 ml', featured: true, alt: 'Garrafa de gin Tanqueray London Dry' }),
  product({ id: 'rocks', name: 'Rock’s', detail: 'Gin seco', category: 'gins', format: 'garrafa', volume: '1 L', featured: true, alt: 'Garrafa de gin seco Rock’s' }),
  product({ id: 'tanqueray-malacca', name: 'Tanqueray Malacca', category: 'gins', format: 'garrafa', alt: 'Garrafa de gin Tanqueray Malacca' }),
  product({ id: 'beefeater', name: 'Beefeater London Dry', category: 'gins', format: 'garrafa', volume: '750 ml', alt: 'Garrafa de gin Beefeater, com tampa vermelha' }),
  product({ id: 'intencion-london-dry', name: 'Intencion London Dry', category: 'gins', format: 'garrafa-alta', alt: 'Garrafa azul de gin Intencion London Dry' }),
  product({ id: 'intencion-melancia', name: 'Intencion Melancia', category: 'gins', format: 'garrafa-alta', alt: 'Garrafa vermelha de gin Intencion sabor melancia' }),

  // Licores
  product({ id: 'licor-43', name: 'Licor 43', detail: 'Original', category: 'licores', format: 'garrafa', featured: true, alt: 'Garrafa de Licor 43 Original' }),
  product({ id: 'ballena', name: 'Ballena', detail: 'Licor de morango com tequila', category: 'licores', format: 'garrafa', volume: '750 ml', featured: true, alt: 'Garrafa rosa de Ballena, licor de morango com tequila' }),
];
