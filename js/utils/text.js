/* Quebra o texto em linhas de até `columns` letras, sem partir palavra. */
export function wrapWords(text, columns) {
  return text.split(' ').reduce((lines, word) => {
    const last = lines.at(-1);
    if (last && last.length + 1 + word.length <= columns) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
    return lines;
  }, []);
}
