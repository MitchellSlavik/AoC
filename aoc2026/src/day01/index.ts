import run from "aocrunner";

const parseInput = (rawInput: string) => rawInput.split("\n").map(Number);

const getFrequencies = (input: number[]) =>
  input.reduce((prev, curr) => {
    prev[curr] = prev[curr] !== undefined ? prev[curr] + 1 : 0;
    return prev;
  }, {} as Record<number, number>);

const computeAnswer = (
  frequencies: Record<number, number>,
  sortFunc: (a: [string, number], b: [string, number]) => number,
) =>
  Object.entries(frequencies)
    .sort(sortFunc)
    .slice(0, 3)
    .reduce((prev, curr) => Number(curr[0]) * prev, 1);

const part1 = (rawInput: string) =>
  computeAnswer(getFrequencies(parseInput(rawInput)), (a, b) => b[1] - a[1]);

const part2 = (rawInput: string) =>
  computeAnswer(getFrequencies(parseInput(rawInput)), (a, b) => a[1] - b[1]);

const input = `57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76`;

run({
  part1: {
    tests: [
      {
        input,
        expected: 186276,
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input,
        expected: 193050,
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
});
