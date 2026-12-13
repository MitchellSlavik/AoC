import run from "aocrunner";

const makeFunction = (button: string) => {
  if(button === 'bksp') {
    return (curr: string) => curr.length > 1 ? curr.substring(0, curr.length-1) : '0';
  }
  if(button === 'oct') {
    return (curr: string) => Number(curr).toString(8);
  }
  if(button.indexOf("->") >= 0) {
    const [a, b] = button.split("->");
    return (curr: string) => curr.replaceAll(a, b);
  }
  if(button.indexOf("/") >= 0) {
    const a = Number(button.substring(1));
    return (curr: string) => Math.floor(Number(curr) / a).toFixed(0);
  }
  if(button.indexOf("*") >= 0) {
    const a = Number(button.substring(1));
    return (curr: string) => Math.floor(Number(curr) * a).toFixed(0);
  }
  return (curr:string) => curr === '0' ? button : curr+button;
}

const parseInput = (rawInput: string) => rawInput.split(" ").map((b) => b.substring(1,b.length-1)).map((b) =>makeFunction(b));

const part1 = (rawInput: string) => {
  const buttons = parseInput(rawInput);

  const possible = new Set<string>();

  buttons.forEach((b1) => {
    buttons.forEach((b2) => {
      buttons.forEach((b3) => {
        possible.add(b3(b2(b1("0"))))
      })
    })
  });

  return possible.values().reduce((prev, curr) => prev + Number(curr), 0);
};

const part2 = (rawInput: string) => {
  const buttons = parseInput(rawInput);

  const possible = new Set<string>();
  const stack = buttons.map((b) => ({ curr: '0', button: b }));

  while(stack.length) {
    const c = stack.pop();
    const after = c.button(c.curr)

    if(after.length >= 5){
      continue;
    }

    if(possible.has(after)){
      continue;
    }

    possible.add(after);

    for(let i = 0; i<buttons.length; i++){
      stack.push({ curr: after, button: buttons[i]});
    }
  }

  return possible.values().reduce((prev, curr) => prev + Number(curr), 0);
};

run({
  part1: {
    tests: [
      {
        input: `[9] [*9] [/2] [1->9] [oct] [bksp]`,
        expected: 4268,
      },
    ],
    solution: part1,
  },
  part2: {
    tests: [
      {
        input: `[9] [*9] [/2] [1->9] [oct] [bksp]`,
        expected: 35332647,
      },
    ],
    solution: part2,
  },
  trimTestInputs: true,
  onlyTests: false,
});
