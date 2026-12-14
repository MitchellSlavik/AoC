import run from "aocrunner";

const parseInput = (rawInput: string) => {
  const lines = rawInput.split("\n");
  const connections: Record<string, Set<string>> = {};

  lines.forEach((l) => {
    const [a, connsUnsplit] = l.split("-");
    const conns = connsUnsplit.split(",");

    if(!connections[a]) {
      connections[a] = new Set();
    }
    conns.forEach((c) => {
      connections[a].add(c);

      if(!connections[c]) {
        connections[c] = new Set();
      }

      connections[c].add(a);
    });
  })

  return connections;
}

const part1 = (rawInput: string) => {
  const connections = parseInput(rawInput);

  const remainingLights = new Set(Object.keys(connections));
  const currentGrid = connections;

  while(Object.keys(currentGrid).length > 1){
    const lessThan4Conns = Object.keys(currentGrid).map((k) => [k, currentGrid[k].size]).filter((v) => ((v[1] as number) < 4)).map((v) => v[0] as string);
    for(let i = 0; i < lessThan4Conns.length; i++) {
      delete currentGrid[lessThan4Conns[i]];

      Object.keys(currentGrid).forEach((k) => {
        currentGrid[k].delete(lessThan4Conns[i]);
      })
    }
  }

  return Number(Object.keys(currentGrid)[0]);
};

const buildGrid = (connections: Record<string, Set<string>>) => {
  const nodes = Object.keys(connections);
  const size = Math.sqrt(nodes.length);
  const placed = new Set<string>();

  // Row 0: start at a corner, walk along the border
  const corner = nodes.find((n) => connections[n].size === 2)!;
  const firstRow = [corner];
  placed.add(corner);
  while (firstRow.length < size) {
    const prev = firstRow[firstRow.length - 1];
    const next = [...connections[prev]].find(
      (n) => !placed.has(n) && connections[n].size < 4,
    )!;
    firstRow.push(next);
    placed.add(next);
  }

  // Every other row: the one unplaced neighbour of the cell above
  const grid = [firstRow];
  for (let r = 1; r < size; r++) {
    const row = grid[r - 1].map(
      (above) => [...connections[above]].find((n) => !placed.has(n))!,
    );
    row.forEach((n) => placed.add(n));
    grid.push(row);
  }

  return grid;
};

const knownPointsReal = {
  '1': {x: 47, y: 30},
  '2': {x:29,y:59},
  '3': {x:56,y:35}
};

const knownPointsTest = {
  '1': {x: 11, y: 20},
  '2': {x:10,y:22},
  '3': {x:12,y:20}
};

const part2 = (rawInput: string) => {
  const kownPoints = rawInput.startsWith('7') ? knownPointsTest : knownPointsReal;
  const targetNode = rawInput.startsWith('7') ? '7' : '2026';
  const connections = parseInput(rawInput);

  const grid = buildGrid(connections);

  return locate(grid, kownPoints, targetNode);
};

// The 8 ways a square grid can be rotated/mirrored: x = xc*c + xr*r, y = yc*c + yr*r
const orientations = [
  [1, 0, 0, 1], [-1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, -1],
  [0, 1, 1, 0], [0, -1, 1, 0], [0, 1, -1, 0], [0, -1, -1, 0],
];

const locate = (
  grid: string[][],
  known: Record<string, { x: number; y: number }>,
  target: string,
) => {
  const pos: Record<string, { r: number; c: number }> = {};
  grid.forEach((row, r) => row.forEach((n, c) => (pos[n] = { r, c })));

  const [anchor, ...rest] = Object.keys(known);

  // Spacing between neighbouring nodes: real distance / grid distance (same for every orientation)
  const other = rest[0];
  const scale =
    (Math.abs(known[other].x - known[anchor].x) + Math.abs(known[other].y - known[anchor].y)) /
    (Math.abs(pos[other].c - pos[anchor].c) + Math.abs(pos[other].r - pos[anchor].r));

  for (const [xc, xr, yc, yr] of orientations) {
    const turn = (n: string) => ({
      x: scale * (xc * pos[n].c + xr * pos[n].r),
      y: scale * (yc * pos[n].c + yr * pos[n].r),
    });

    // Shift so the anchor lands on its known coordinate
    const a = turn(anchor);
    const dx = known[anchor].x - a.x;
    const dy = known[anchor].y - a.y;
    const place = (n: string) => ({ x: turn(n).x + dx, y: turn(n).y + dy });

    // Keep this orientation only if the other known points also land correctly
    if (rest.every((n) => place(n).x === known[n].x && place(n).y === known[n].y)) {
      const t = place(target);
      return `${t.x},${t.y}`;
    }
  }

  throw new Error("No orientation matches the known points");
};

const input= `7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3`

run({
  part1: {
    tests: [
      {
        input,
        expected: 6,
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input,
        expected: "12,22",
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
});
