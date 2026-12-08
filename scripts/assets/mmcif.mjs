// Leitura mínima de PDBx/mmCIF (sem dependências) para o pipeline molecular
// do BioScale (`prepare-molecular-structure.mjs`). Lê categorias em `loop_`
// e categorias de par chave–valor, com valores entre aspas simples ou duplas
// e campos de texto delimitados por `;`. Não interpreta o dicionário: devolve
// os valores como texto, e o pipeline converte só o que usa.

/** Divide o texto em tokens CIF, com a linha de cada um (campos `;` viram um token). */
function tokenize(text) {
  const tokens = [];
  const lines = text.split(/\r?\n/);
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (line.startsWith(";")) {
      const block = [line.slice(1)];
      index += 1;
      while (index < lines.length && !lines[index].startsWith(";")) {
        block.push(lines[index]);
        index += 1;
      }
      tokens.push({ value: block.join("\n").trim(), quoted: true });
      continue;
    }
    let i = 0;
    while (i < line.length) {
      while (i < line.length && (line[i] === " " || line[i] === "\t")) i += 1;
      if (i >= line.length || line[i] === "#") break;
      const quote = line[i];
      if (quote === "'" || quote === '"') {
        let j = i + 1;
        // A aspa só fecha o valor quando seguida de espaço ou do fim da linha.
        while (j < line.length && !(line[j] === quote && (j + 1 === line.length || line[j + 1] === " " || line[j + 1] === "\t"))) j += 1;
        tokens.push({ value: line.slice(i + 1, j), quoted: true });
        i = j + 1;
      } else {
        let j = i;
        while (j < line.length && line[j] !== " " && line[j] !== "\t") j += 1;
        tokens.push({ value: line.slice(i, j), quoted: false });
        i = j;
      }
    }
  }
  return tokens;
}

const isTag = (token) => !token.quoted && token.value.startsWith("_");
const isKeyword = (token) => !token.quoted && (token.value === "loop_" || token.value.startsWith("data_") || token.value.startsWith("save_"));

/**
 * Categorias do bloco de dados: `{ categoria: [{ campo: valor }] }`. Uma
 * categoria de pares chave–valor vira uma única linha.
 */
export function parseMmcif(text) {
  const tokens = tokenize(text);
  const categories = {};
  const add = (category, row) => {
    (categories[category] ??= []).push(row);
  };
  let i = 0;
  while (i < tokens.length) {
    const token = tokens[i];
    if (!token.quoted && token.value === "loop_") {
      i += 1;
      const tags = [];
      while (i < tokens.length && isTag(tokens[i])) {
        tags.push(tokens[i].value);
        i += 1;
      }
      const category = tags[0].slice(1, tags[0].indexOf("."));
      const fields = tags.map((tag) => tag.slice(tag.indexOf(".") + 1));
      const values = [];
      while (i < tokens.length && !isTag(tokens[i]) && !isKeyword(tokens[i])) {
        values.push(tokens[i].value);
        i += 1;
      }
      if (values.length % fields.length !== 0) {
        throw new Error(`mmCIF loop ${category}: ${values.length} values for ${fields.length} fields.`);
      }
      for (let start = 0; start < values.length; start += fields.length) {
        add(category, Object.fromEntries(fields.map((field, k) => [field, values[start + k]])));
      }
      continue;
    }
    if (isTag(token)) {
      const category = token.value.slice(1, token.value.indexOf("."));
      const field = token.value.slice(token.value.indexOf(".") + 1);
      const value = tokens[i + 1];
      if (value === undefined || isTag(value) || isKeyword(value)) throw new Error(`mmCIF tag ${token.value} has no value.`);
      const rows = (categories[category] ??= [{}]);
      rows[0][field] = value.value;
      i += 2;
      continue;
    }
    i += 1;
  }
  return categories;
}

/** Valor ausente (`?`) ou inaplicável (`.`) em mmCIF. */
export const isMissing = (value) => value === undefined || value === "?" || value === ".";
