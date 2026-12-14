import run from "aocrunner";

const parseInput = (rawInput: string) => rawInput.split("\n").map((l) => l.split(": ")[1]);

const part1 = (rawInput: string) => {
  const [seed, startStr, lengthStr] = parseInput(rawInput);
  const [start, length] = [startStr, lengthStr].map(Number);

  let expand = seed;
  let step = 1;

  while(expand.length <= start + length) {
    expand += expand.substring(step-1, step+step-1).split("").reverse().join("");
    step++;
  }

  return expand.substring(start-1, start + length-1);
};

const part2 = (rawInput: string) => {
  const [seed, startStr, lengthStr] = parseInput(rawInput);
  let [start, length] = [startStr, lengthStr].map(Number);

  start += 100000000000000;

  return Array.from({ length }, (_, i) => charAt(seed, start - 1 + i)).join("");
};

const charAt = (seed: string, p: number) => {
  const L = seed.length;
  while (p >= L) {
    const q = p - L;
    let k = Math.floor((1 + Math.sqrt(1 + 8 * q)) / 2);
    while ((k * (k - 1)) / 2 > q) k--;
    while ((k * (k + 1)) / 2 <= q) k++;
    p = 2 * k - 2 - (q - (k * (k - 1)) / 2);
  }
  return seed[p];
};

run({
  part1: {
    tests: [
      {
        input: `Seed: abcde
Password start: 60
Password length: 8`,
        expected: "dceacbed",
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `Seed: abcde
Password start: 60
Password length: 8`,
        expected: "edebcaac",
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
});
