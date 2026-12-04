import run from "aocrunner";

const parseInput = (rawInput: string) => rawInput.split("\n");

const doesMatch = (template: string, test: string) => {
  const testRightLength = test
    .repeat(Math.ceil(template.length / test.length))
    .slice(0, template.length);

  let i = 0;
  while (i < template.length) {
    if (template[i] === "?") {
      i++;
      continue;
    }
    if (template[i] === testRightLength[i]) {
      i++;
      continue;
    }
    return false;
  }
  return true;
};

// const findMatch = (template: string, currentPrefix: string) => {
//   if(currentPrefix !== '') {
//     if(doesMatch(template, currentPrefix)) {
//       return currentPrefix;
//     }
//   }
//   if(currentPrefix.length >= template.length) {
//     console.log("we f'd up.....", template, currentPrefix);
//     return '';
//   }
//   const spot = template[currentPrefix.length];
//   if(spot !== '?'){
//     return findMatch(template, currentPrefix + spot);
//   }

// }

const guessToTest = (g: number) => {
  return g.toString(7);
};

const lineToB6 = (l: string) => {
  return l
    .replaceAll("r", "6")
    .replaceAll("o", "1")
    .replaceAll("y", "2")
    .replaceAll("g", "3")
    .replaceAll("b", "4")
    .replaceAll("v", "5");
};

const doesStrMatch = (str: string) => {
  const noUnknown = str.replaceAll("?", "");
  return new Set(noUnknown.split("")).size <= 1;
};

const part1 = (rawInput: string) => {
  const input = parseInput(rawInput);

  let total = 0;

  input.forEach((l) => {
    let colWidth = 1;

    while (colWidth < l.length) {
      let cols: string[] = new Array(colWidth).fill("");
      for (let i = 0; i < l.length; i++) {
        cols[i % colWidth] += l[i];
      }
      //console.log(colWidth, cols);
      if (cols.reduce((prev, str) => prev && doesStrMatch(str), true)) {
        total += colWidth;
        break;
      }
      colWidth++;
    }
  });

  return total;
};

const part2 = (rawInput: string) => {
  const input = parseInput(rawInput).join("");

  let total = 0;

  let colWidth = 1;

  while (colWidth < input.length) {
    let cols: string[] = new Array(colWidth).fill("");
    for (let i = 0; i < input.length; i++) {
      cols[i % colWidth] += input[i];
    }
    // console.log(colWidth, cols);
    if (cols.reduce((prev, str) => prev && doesStrMatch(str), true)) {
      total += colWidth;
      break;
    }
    colWidth++;
  }

  return total;
};

run({
  part1: {
    tests: [
      {
        input: `rgbrgbrgbr
?rv
o??v???y
??bg?v??
??b?????
???`,
        expected: 16,
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `rro??
?g
?g???
??r?????
??g?
??
yy?v?o
???v
b?g??
?y??v?or
????r?o
??
?????
?r??v?r`,
        expected: 16,
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
});
