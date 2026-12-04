import run from "aocrunner";

const parseInput = (rawInput: string) => rawInput.split("");

const part1 = (rawInput: string) => {
  const input = parseInput(rawInput);

  let current = `r`;
  const fullRow = "roygbv".split("");

  const distance = (curr: string, target: string): number => {
    const currIndex = fullRow.indexOf(curr);
    const targetIndex = fullRow.indexOf(target);
    if (currIndex === -1 || targetIndex === -1) {
      console.log("NOT FOUND", curr, target);
      return 0;
    }
    if (currIndex === targetIndex) {
      return 6;
    }
    if (currIndex < targetIndex) {
      return targetIndex - currIndex;
    }
    return 6 - currIndex + targetIndex;
  };

  let totalDistance = 0;

  input.forEach((v) => {
    totalDistance += distance(current, v);
    current = v;
  });

  return totalDistance;
};

const part2 = (rawInput: string) => {
  let input = parseInput(rawInput);

  const sortOrder = "rvbgyo";

  input.sort((a, b) => {
    return sortOrder.indexOf(a) - sortOrder.indexOf(b);
  });

  let current = `r`;
  const fullRow = "roygbv".split("");

  const distance = (curr: string, target: string): number => {
    const currIndex = fullRow.indexOf(curr);
    const targetIndex = fullRow.indexOf(target);
    if (currIndex === -1 || targetIndex === -1) {
      console.log("NOT FOUND", curr, target);
      return 0;
    }
    if (currIndex === targetIndex) {
      return 6;
    }
    if (currIndex < targetIndex) {
      return targetIndex - currIndex;
    }
    return 6 - currIndex + targetIndex;
  };

  let totalDistance = 0;

  input.forEach((v) => {
    totalDistance += distance(current, v);
    current = v;
  });

  return totalDistance;
};

run({
  part1: {
    tests: [
      {
        input: `obbvb`,
        expected: 16,
      },
      {
        input: `roygbv`,
        expected: 11,
      },
      {
        input: `vbgyor`,
        expected: 30,
      },
      {
        input: `vvvvvv`,
        expected: 35,
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `rybryb`,
        expected: 32,
      },
      {
        input: `rvvvbg`,
        expected: 33,
      },
      {
        input: `groovyyoyo`,
        expected: 55,
      },
      {
        input: `roygbvroygbvroygbv`,
        expected: 103,
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
});
