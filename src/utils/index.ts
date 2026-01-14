// utils.ts
import { Chess, Square } from "chess.js";
import { Vector } from "react-native-redash";
import { SIZE } from "constant"; 

export const toTranslation = (to: Square) => {
  "worklet";
  const tokens = to.split("");
  const col = tokens[0];
  const row = tokens[1];
  if (!col || !row) return { x: 0, y: 0 };
  
  const indices = {
    x: col.charCodeAt(0) - "a".charCodeAt(0),
    y: parseInt(row, 10) - 1,
  };
  return {
    x: indices.x * SIZE,
    y: (7 - indices.y) * SIZE,
  };
};

export const toPosition = ({ x, y }: Vector) => {
  "worklet";
  const col = String.fromCharCode(97 + Math.round(x / SIZE));
  const row = `${8 - Math.round(y / SIZE)}`;
  return `${col}${row}` as Square;
};

// Simple Random Bot
export const getBotMove = (chess: Chess) => {
    const moves = chess.moves({ verbose: true });
    if (moves.length === 0) return null;
    const randomMove = moves[Math.floor(Math.random() * moves.length)];
    return randomMove;
};