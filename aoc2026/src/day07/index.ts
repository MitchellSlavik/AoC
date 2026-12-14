import run from "aocrunner";

// One equation: (coef of each point) = rhs. Points with coef 0 are left out of the map.
type Row = { coef: Map<string, bigint>, rhs: [bigint, bigint] };

const parseInput = (rawInput: string): Row[] => rawInput.split("\n").map((l) => {
  const [id, loc] = l.split(" is ");

  if(loc.includes("at")) {
    const [x, y]= loc.substring(3).split(",").map(BigInt);
    return { coef: new Map([[id, 1n]]), rhs: [BigInt(x), BigInt(y)] };
  } else if(loc.includes("between")) {
    const [a,b]=loc.substring(8).split(" and ");
    return { coef: new Map([[id, 2n], [a, -1n], [b, -1n]]), rhs: [0n, 0n] };
  } else if(loc.includes("from")) {
    const [coords, relId] = loc.split(" from ");
    const [dx, dy]= coords.split(",").map(Number);
    return { coef: new Map([[id, 1n], [relId, -1n]]), rhs: [BigInt(dx), BigInt(dy)] };
  } else {
    console.log("what?");
    return { coef: new Map(), rhs: [BigInt(0), BigInt(0)]};
  }
});

const gcd = (a: bigint, b: bigint): bigint => {
  if (a < 0n) a = -a;
  if (b < 0n) b = -b;
  while (b !== 0n) [a, b] = [b, a % b];
  return a;
};

const eliminate = (target: Row, source: Row, id: string) => {
  const t = target.coef.get(id)!;
  const s = source.coef.get(id)!;

  for (const [k, v] of target.coef) target.coef.set(k, v * s);
  target.rhs = [target.rhs[0] * s, target.rhs[1] * s];

  for (const [k, v] of source.coef) {
    const next = (target.coef.get(k) ?? 0n) - v * t;
    if (next === 0n) target.coef.delete(k);
    else target.coef.set(k, next);
  }
  target.rhs = [target.rhs[0] - source.rhs[0] * t, target.rhs[1] - source.rhs[1] * t];

  // keep numbers small: divide the whole row by its gcd
  let g = gcd(target.rhs[0], target.rhs[1]);
  for (const v of target.coef.values()) g = gcd(g, v);
  if (g > 1n) {
    for (const [k, v] of target.coef) target.coef.set(k, v / g);
    target.rhs = [target.rhs[0] / g, target.rhs[1] / g];
  }
};

const solveFor = (rows: Row[], target: string): [bigint, bigint] | undefined => {
  // solved.get(id) = the one row that still mentions id. No other solved row mentions it.
  const solved = new Map<string, Row>();

  for (const row of rows) {

    // 1. remove every already-solved point from the new row
    for (const [id, solvedRow] of solved) {
      if (row.coef.has(id)) eliminate(row, solvedRow, id);
    }

    // row said nothing new
    if (row.coef.size === 0) continue;

    // 2. this row now "owns" one of its remaining points
    const owned = row.coef.keys().next().value!;

    // 3. remove that point from every older row
    for (const solvedRow of solved.values()) {
      if (solvedRow.coef.has(owned)) eliminate(solvedRow, row, owned);
    }

    solved.set(owned, row);
  }

  const row = solved.get(target);
  // only a real answer if the target is the last point left in its row
  if (!row || row.coef.size !== 1) return undefined;

  const c = row.coef.get(target)!;
  return [row.rhs[0] / c, row.rhs[1] / c];
};

const part1 = (rawInput: string) => {
  const [x, y] = solveFor(parseInput(rawInput), "SHOVEL")!;
  return `${x},${y}`;
};

const part2 = (rawInput: string) => {
  const [x, y] = solveFor(parseInput(rawInput), "X")!;
  return `${x},${y}`;
};

const input = `A is at 10606,13707
B is +17,-161 from A
C is -91,+60 from D
E is at 10379,13888
G is +0,-0 from H
SHOVEL is between F and C
F is at 9960,13817
D is between E and B`

run({
  part1: {
    tests: [
      {
        input,
        expected: "10185,13797",
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      // {
      //   input: ``,
      //   expected: "",
      // },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
});
