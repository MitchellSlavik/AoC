import run from "aocrunner";

const parseInput = (rawInput: string) =>
  rawInput.split("\n").map((line) => line.split(""));

const part1 = (rawInput: string) => {
  const input = parseInput(rawInput);

  let squares = 0;
  for (let y = 0; y < input.length; y++) {
    for (let x = 0; x < input[y].length; x++) {
      if (input[y][x] !== "#") continue;
      for (
        let sqSz = 1;
        y + sqSz < input.length && x + sqSz < input[y].length;
        sqSz++
      ) {
        if (
          input[y][x + sqSz] === "#" &&
          input[y + sqSz][x] === "#" &&
          input[y + sqSz][x + sqSz] === "#"
        ) {
          squares++;
        }
      }
    }
  }

  return squares;
};

const safeArrayAccess = (arr: string[][], y: number, x: number): string => {
  if (y < 0 || y >= arr.length) return ".";
  if (x < 0 || x >= arr[y].length) return ".";
  return arr[y][x];
};

const part2 = (rawInput: string) => {
  const input = parseInput(rawInput);

  let squares = 0;
  for (let y = 0; y < input.length; y++) {
    for (let x = 0; x < input[y].length; x++) {
      if (input[y][x] !== "#") continue;
      for (
        let sqSz = 1;
        sqSz < Math.max(input.length, input[0].length);
        sqSz++
      ) {
        let cX = sqSz;
        while (cX > 0) {
          let cY = sqSz - cX;

          if (safeArrayAccess(input, y + cY, x + cX) === "#") {
            if (safeArrayAccess(input, y + cY + cX, x + cX - cY) === "#") {
              if (safeArrayAccess(input, y + cX, x - cY) === "#") {
                squares++;
              }
            }
          }

          cX--;
        }
      }
    }
  }

  return squares;
};

run({
  part1: {
    tests: [
      {
        input: `#...#
.....
.....
.....
#...#`,
        expected: 1,
      },
      {
        input: `.#..#
.....
.....
.#..#
.....`,
        expected: 1,
      },
      {
        input: `#.###
.##.#
##.##
.#.#.
.##.#`,
        expected: 1,
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `#.###
.##.#
##.##
.#.#.
.##.#`,
        expected: 5,
      },
      {
        input: `#..#..#
.......
.......
#..#..#
.......
.......
#..#..#`,
        expected: 6,
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
});
