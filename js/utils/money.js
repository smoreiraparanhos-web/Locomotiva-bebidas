/* 9.5 vira "R$ 9,50". */
export const money = (value) => `R$ ${value.toFixed(2).replace('.', ',')}`;
