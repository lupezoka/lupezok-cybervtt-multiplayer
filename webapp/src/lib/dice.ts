export type RollResult = {
  total: number;
  results: number[];
  modifier: number;
  notation: string;
  label?: string;
  time: string;
  error?: string; // <- importante para não quebrar execução
};

// 🔒 limites de segurança
const MAX_DICE = 1000;
const MAX_SIDES = 1000;
const MAX_RESULTS = 5000;

export function rollDice(notation: string, label?: string): RollResult {
  const now = new Date();
  const time = `${now.getHours().toString().padStart(2, "0")}:${now
    .getMinutes()
    .toString()
    .padStart(2, "0")}`;

  // base segura de retorno
  const safeReturn = (
    errorMsg: string
  ): RollResult => ({
    total: 0,
    results: [],
    modifier: 0,
    notation,
    label,
    time,
    error: errorMsg,
  });

  // validação inicial
  if (!notation || typeof notation !== "string") {
    return safeReturn("Invalid notation");
  }

  const cleanNotation = notation.replace(/\s+/g, "").toLowerCase();

  if (cleanNotation.length === 0) {
    return safeReturn("Empty notation");
  }

  // split seguro (remove vazios)
  const parts = cleanNotation
    .split(/([+-])/)
    .filter((p) => p !== "");

  let total = 0;
  const results: number[] = [];
  let modifier = 0;
  let currentOperator: "+" | "-" = "+";

  for (const part of parts) {
    // operador
    if (part === "+" || part === "-") {
      currentOperator = part;
      continue;
    }

    // 🎲 DADOS
    if (part.includes("d")) {
      const match = part.match(/^(\d*)d(\d+)$/);

      if (!match) {
        return safeReturn(`Invalid dice format: ${part}`);
      }

      const count = parseInt(match[1] || "1", 10);
      const sides = parseInt(match[2], 10);

      // 🔒 validações críticas
      if (isNaN(count) || count <= 0) {
        return safeReturn(`Invalid dice count: ${part}`);
      }

      if (isNaN(sides) || sides <= 0) {
        return safeReturn(`Invalid dice sides: ${part}`);
      }

      if (count > MAX_DICE) {
        return safeReturn(`Too many dice (max ${MAX_DICE})`);
      }

      if (sides > MAX_SIDES) {
        return safeReturn(`Too many sides (max ${MAX_SIDES})`);
      }

      // rolagem segura
      for (let i = 0; i < count; i++) {
        if (results.length >= MAX_RESULTS) {
          return safeReturn("Too many results stored");
        }

        const roll = Math.floor(Math.random() * sides) + 1;
        const rollValue = currentOperator === "+" ? roll : -roll;

        results.push(rollValue);
        total += rollValue;
      }
    } else {
      // 🔢 MODIFICADOR
      const value = parseInt(part, 10);

      if (isNaN(value)) {
        return safeReturn(`Invalid modifier: ${part}`);
      }

      const modValue = currentOperator === "+" ? value : -value;
      modifier += modValue;
      total += modValue;
    }
  }

  return {
    total,
    results,
    modifier,
    notation,
    label,
    time,
  };
}

/**
 * Formata o resultado para exibição incluindo o autor da rolagem
 */
export function formatRollDetail(result: RollResult): string {
  if (result.error) {
    return `Erro: ${result.error}`;
  }

  // O label agora conterá o nome do usuário enviado pela UI
  const userPrefix = result.label ? `${result.label.toUpperCase()}: ` : "";
  
  const rollDetails = `[${result.results.join(", ")}]`;

  const modStr =
    result.modifier !== 0
      ? ` ${result.modifier > 0 ? "+" : ""}${result.modifier}`
      : "";

  return `${userPrefix}${rollDetails}${modStr}`;
}
