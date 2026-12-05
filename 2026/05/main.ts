import * as path from 'path';
import * as fs from 'fs';
import { sumArr } from '../lib/array';

const __dirname = path.dirname(new URL(import.meta.url).pathname);
const inputPath = path.join(__dirname, 'input.txt');
const inputTestPath = path.join(__dirname, 'test1.txt');

const run = async () => {
    // const input = parseInput(inputTestPath);
    const input = parseInput(inputPath);

    const visitedStates = new Set<number>()
    visitedStates.add(0);
    const sequences: Sequence[] = [{
        stepCount: 0,
        value: 0,
        steps: []
    }]

    while (sequences.length) {
        const current = sequences.shift()!;

        if (current.stepCount >= 3) continue;

        for (const instr of input) {
            const newValue = calculateValue(current.value, instr);
            if (!visitedStates.has(newValue)) {
                visitedStates.add(newValue);
                sequences.push({
                    stepCount: current.stepCount + 1,
                    steps: [...current.steps].concat([instr]),
                    value: newValue,
                })
            }
        }
    }

    const result = sumArr([...visitedStates.values()]);

    console.log(result)
}

const calculateValue = (value: number, instr: string): number => {
    if (instr === 'bksp') {
        return Math.floor(value / 10);
    } else if (instr === 'oct') {
        let tmpValue = value;
        const cifers: number[] = [];
        while (tmpValue) {
            const newCipher = tmpValue % 8;
            cifers.push(newCipher);
            tmpValue = Math.floor(tmpValue / 8)
        }
        let numberStr = '';
        while (cifers.length) {
            numberStr += cifers.pop();
        }

        return Number(numberStr)
    } else if (instr.includes('->')) {
        const [from, to] = instr.split('->').map(Number) as [number, number];

        const oldCiphers = (value + '').split('').map(Number);
        const newCiphers: number[] = [];
        for (const cipher of oldCiphers) {
            if (cipher === from) {
                newCiphers.push(to)
            } else {
                newCiphers.push(cipher)
            }
        }

        return Number(newCiphers.join(''))
    } else if (instr.startsWith('/')) {
        const dividedBy = Number(instr.substring(1))

        return Math.floor(value / dividedBy);
    } else if (instr.startsWith('*')) {
        const mulBy = Number(instr.substring(1))

        return value * mulBy
    } else {
        return Number(value + instr)
    }
}

interface Sequence {
    stepCount: number;
    steps: string[];
    value: number;
}

const parseInput = (inputPath: string) => {
    const data = fs.readFileSync(inputPath, 'utf8');
    const lines: string[] = data.split("\n");

    const instrLine = lines[0]!;
    const instructions = instrLine.split(" ").map(instr => instr.substring(1, instr.length - 1));

    return instructions;
}



const test = () => {
    console.assert(calculateValue(26, 'bksp') === 2, 'bkspc1');
    console.assert(calculateValue(2, 'bksp') === 0, 'bkspc2');
    console.assert(calculateValue(0, 'bksp') === 0, 'bkspc3');

    console.assert(calculateValue(123, 'oct') === 173, 'oct1');
    console.assert(calculateValue(173, 'oct') === 255, 'oct2');

    console.assert(calculateValue(101, '1->8') === 808);
    console.assert(calculateValue(808, '1->8') === 808);
    console.assert(calculateValue(0, '0->8') === 8);
    console.assert(calculateValue(0, '1->8') === 0);

    console.assert(calculateValue(118, '/7') === 16);
    console.assert(calculateValue(16, '/7') === 2);

    console.assert(calculateValue(0, '*11') === 0);
    console.assert(calculateValue(123, '*11') === 1353);

    console.assert(calculateValue(0, '3') === 3);
    console.assert(calculateValue(3, '3') === 33);
}

test();

run();
