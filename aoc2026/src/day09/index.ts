import run from "aocrunner";

const parseInput = (rawInput: string) =>
  rawInput.split(/\r?\n/).map((l) => l.split(""));

// Directions: 0 = up, 1 = right, 2 = down, 3 = left
const PIECE_DIRS: Record<string, number[]> = {
  "|": [0, 2],
  "-": [1, 3],
  F: [1, 2],
  "7": [2, 3],
  L: [0, 1],
  J: [0, 3],
};
const DIRS_PIECE: Record<string, string> = Object.fromEntries(
  Object.entries(PIECE_DIRS).map(([p, d]) => [d.join(""), p]),
);

const UNKNOWN = 0;
const ON = 1;
const OFF = 2;

/**
 * Works on the edges between cells: each cell needs exactly 2 edges ON.
 * singleLoop = false: only fills tiles that can be deduced, the rest stay ".".
 * singleLoop = true: fills every "." so all traces form one single loop
 * (forbids closing a loop early, guesses with backtracking when stuck).
 */
const solve = (grid: string[][], singleLoop: boolean) => {
  const H = grid.length;
  const W = grid[0].length;
  const WH = W * H;

  const open = new Uint8Array(WH);
  let cellCount = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (grid[y][x] !== "#") {
        open[y * W + x] = 1;
        cellCount++;
      }
    }
  }

  // Edge id: horizontal (c to c+1) = c, vertical (c to c+W) = WH + c
  const cellEdges = new Int32Array(WH * 4).fill(-1);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const c = y * W + x;
      if (!open[c]) continue;
      if (y > 0 && open[c - W]) cellEdges[c * 4 + 0] = WH + c - W;
      if (x < W - 1 && open[c + 1]) cellEdges[c * 4 + 1] = c;
      if (y < H - 1 && open[c + W]) cellEdges[c * 4 + 2] = WH + c;
      if (x > 0 && open[c - 1]) cellEdges[c * 4 + 3] = c - 1;
    }
  }

  const state = new Uint8Array(WH * 2);
  const deg = new Uint8Array(WH); // ON edges per cell
  const unk = new Uint8Array(WH); // UNKNOWN edges per cell
  const end = new Int32Array(WH); // other end of the path a cell terminates
  for (let c = 0; c < WH; c++) {
    end[c] = c;
    for (let d = 0; d < 4; d++) if (cellEdges[c * 4 + d] >= 0) unk[c]++;
  }

  let onCount = 0;
  const edgeTrail: number[] = [];
  const endTrail: number[] = [];
  const queue: number[] = [];

  const edgeBetween = (a: number, b: number) => {
    const lo = Math.min(a, b);
    const hi = Math.max(a, b);
    if (hi - lo === W) return WH + lo;
    if (hi - lo === 1 && lo % W !== W - 1) return lo;
    return -1;
  };

  const set = (e: number, v: number): boolean => {
    if (state[e] === v) return true;
    if (state[e] !== UNKNOWN) return false;
    const a = e < WH ? e : e - WH;
    const b = e < WH ? a + 1 : a + W;

    let closeCheck = -1;
    if (v === ON) {
      if (deg[a] >= 2 || deg[b] >= 2) return false;
      const ea = end[a];
      const eb = end[b];
      if (!singleLoop) {
        // no loop bookkeeping needed
      } else if (ea === b) {
        // closes a loop: only legal if it is the full loop
        if (onCount + 1 !== cellCount) return false;
      } else {
        endTrail.push(ea, end[ea], eb, end[eb]);
        end[ea] = eb;
        end[eb] = ea;
        closeCheck = edgeBetween(ea, eb);
      }
      deg[a]++;
      deg[b]++;
      onCount++;
    }
    state[e] = v;
    unk[a]--;
    unk[b]--;
    edgeTrail.push(e);
    queue.push(a, b);

    // the two ends of the merged path may not join unless that finishes the loop
    if (
      closeCheck >= 0 &&
      state[closeCheck] === UNKNOWN &&
      onCount + 1 !== cellCount
    ) {
      return set(closeCheck, OFF);
    }
    return true;
  };

  const propagate = (): boolean => {
    while (queue.length) {
      const c = queue.pop()!;
      const d = deg[c];
      const u = unk[c];
      if (d > 2 || d + u < 2) {
        queue.length = 0;
        return false;
      }
      if (u === 0) continue;
      const v = d === 2 ? OFF : d + u === 2 ? ON : UNKNOWN;
      if (v === UNKNOWN) continue;
      for (let k = 0; k < 4; k++) {
        const e = cellEdges[c * 4 + k];
        if (e >= 0 && state[e] === UNKNOWN && !set(e, v)) {
          queue.length = 0;
          return false;
        }
      }
    }
    return true;
  };

  const undo = (edgeLen: number, endLen: number) => {
    while (edgeTrail.length > edgeLen) {
      const e = edgeTrail.pop()!;
      const a = e < WH ? e : e - WH;
      const b = e < WH ? a + 1 : a + W;
      if (state[e] === ON) {
        deg[a]--;
        deg[b]--;
        onCount--;
      }
      state[e] = UNKNOWN;
      unk[a]++;
      unk[b]++;
    }
    while (endTrail.length > endLen) {
      const val = endTrail.pop()!;
      const idx = endTrail.pop()!;
      end[idx] = val;
    }
  };

  // Edge to guess next: from the cell with the fewest remaining choices
  const pick = (): number => {
    let best = -1;
    let bestScore = 99;
    for (let c = 0; c < WH; c++) {
      const u = unk[c];
      if (u === 0) continue;
      const score = deg[c] === 1 ? u : u === 3 ? 4 : 7;
      if (score < bestScore) {
        bestScore = score;
        best = c;
        if (score === 2) break;
      }
    }
    if (best < 0) return -1;
    for (let k = 0; k < 4; k++) {
      const e = cellEdges[best * 4 + k];
      if (e >= 0 && state[e] === UNKNOWN) return e;
    }
    return -1;
  };

  // Seed with the pre-printed traces
  let ok = true;
  for (let y = 0; y < H && ok; y++) {
    for (let x = 0; x < W && ok; x++) {
      const c = y * W + x;
      const dirs = PIECE_DIRS[grid[y][x]];
      if (open[c]) queue.push(c);
      if (!dirs) continue;
      for (let d = 0; d < 4 && ok; d++) {
        const e = cellEdges[c * 4 + d];
        if (dirs.includes(d)) ok = e >= 0 && set(e, ON);
        else if (e >= 0) ok = set(e, OFF);
      }
    }
  }
  if (!ok) throw new Error("Pre-printed traces contradict each other");

  // Depth-first search with an explicit stack
  const stack: { e: number; edgeLen: number; endLen: number; flipped: boolean }[] = [];
  let guesses = 0;
  ok = propagate();
  if (!ok) throw new Error("Board has no valid completion");
  while (singleLoop) {
    if (ok) {
      const e = pick();
      if (e < 0) break; // solved
      guesses++;
      stack.push({
        e,
        edgeLen: edgeTrail.length,
        endLen: endTrail.length,
        flipped: false,
      });
      ok = set(e, ON) && propagate();
    } else {
      while (stack.length && stack[stack.length - 1].flipped) stack.pop();
      const top = stack[stack.length - 1];
      if (!top) throw new Error("No solution");
      queue.length = 0;
      undo(top.edgeLen, top.endLen);
      top.flipped = true;
      ok = set(top.e, OFF) && propagate();
    }
  }

  const solved = grid.map((row) => [...row]);
  for (let c = 0; c < WH; c++) {
    if (!open[c]) continue;
    const dirs: number[] = [];
    for (let d = 0; d < 4; d++) {
      const e = cellEdges[c * 4 + d];
      if (e >= 0 && state[e] === ON) dirs.push(d);
    }
    if (dirs.length === 2) solved[Math.floor(c / W)][c % W] = DIRS_PIECE[dirs.join("")];
  }
  return { solved, guesses };
};

const TYPE_MULT: Record<string, number> = {
  "|": 2,
  "-": 3,
  F: 5,
  "7": 7,
  L: 11,
  J: 13,
};

const printTime = (board: string[][]) => {
  let total = 0;
  for (let y = 0; y < board.length; y++) {
    for (let x = 0; x < board[y].length; x++) {
      total += (1 + y + x * 1000) * (TYPE_MULT[board[y][x]] ?? 0);
    }
  }
  return total;
};

const part1 = (rawInput: string) =>
  printTime(solve(parseInput(rawInput), false).solved);

const part2 = (rawInput: string) =>
  printTime(solve(parseInput(rawInput), true).solved);

const input1 = `...#..
......
F...F.
L..7..
......
...#..`;

const input2 = `F-7
|#|
L-J`;

const input3 = `..........
.|.F..|...
..|....-..
...L.F-..J
L...#...-.
.....-...|
..7#L..|..
|.........
..||..-.-.
..........`;

run({
  part1: {
    tests: [
      {
        input: input1,
        expected: 290521,
      },
      {
        input: input2,
        expected: 50104,
      },
      {
        input: input3,
        expected: 1853455,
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
