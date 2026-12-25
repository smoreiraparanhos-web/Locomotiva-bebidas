/* Dados oficiais da loja. Fontes: perfil @locomotivabebidas no Instagram e, para o horário,
   a ficha da loja no Google (25/12/2026). O endereço, o telefone e o horário também aparecem escritos no index.html (para o Google ler sem
   JavaScript); `npm test` acusa se os dois lados ficarem diferentes. */
export const STORE = {
  name: 'Locomotiva Bebidas',
  whatsapp: '5551980443213',
  phoneDisplay: '(51) 98044-3213',
  instagram: 'https://www.instagram.com/locomotivabebidas/',
  address: { street: 'Av. Emancipação, 417', district: 'Centro', city: 'Eldorado do Sul', state: 'RS' },
  /* Começa no domingo, como o getDay() do JavaScript. */
  hours: [
    { opens: '10:00', closes: '00:00' },
    { opens: '13:00', closes: '00:00' },
    { opens: '13:00', closes: '02:00' },
    { opens: '13:00', closes: '02:00' },
    { opens: '13:00', closes: '02:00' },
    { opens: '14:00', closes: '04:00' },
    { opens: '18:00', closes: '04:00' },
  ],
};
