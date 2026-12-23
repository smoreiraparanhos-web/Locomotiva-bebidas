/* Campanhas e eventos. A seção só aparece no site quando existe campanha
   aprovada e dentro do prazo; vencida, some sozinha.

   Exemplo:
   {
     id: 'festa-de-marco',
     title: 'Festa de março',
     text: 'Sábado, a partir das 20h, na loja.',
     image: { src: 'assets/images/campaigns/festa-de-marco.webp', width: 900, height: 1200, alt: 'Cartaz da festa de março' },
     startsAt: '2027-03-01',
     endsAt: '2027-03-20',      // último dia em que aparece
     approved: true,            // só depois do "sim" da loja
     message: 'Olá! Quero saber mais sobre a festa de março.',
   } */
export const CAMPAIGNS = [];
