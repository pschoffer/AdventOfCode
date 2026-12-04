import * as path from 'path';
import * as fs from 'fs';
import { sumArr } from '../lib/array';

const __dirname = path.dirname(new URL(import.meta.url).pathname);
const inputPath = path.join(__dirname, 'input.txt');
const inputTestPath = path.join(__dirname, 'test1.txt');

const COLORS = ['r', 'o', 'y', 'g', 'b', 'v']

const run = async () => {
    // const input = parseInput(inputTestPath);
    const input = parseInput(inputPath);

    const barCode = input.join('');

    const instructionCount = getMinInstructionCount(barCode);

    console.log(instructionCount)
}

const getMinInstructionCount = (barCode: string) => {
    let instrLength = 3;

    while (instrLength <= barCode.length) {
        let pattern = ''
        for (let ix = 0; ix < instrLength; ix++) {
            pattern += '?'
        }

        if (doesPatternCoverBarCode(barCode, pattern)) return instrLength;
        instrLength++;
    }

    return instrLength;
}


const doesPatternCoverBarCode = (barCode: string, pattern: string): boolean => {
    let currentPattern = pattern;
    let remainder = barCode;
    while (remainder.length) {
        const nextMatchResult = matchPatternAtStart(remainder, currentPattern);
        console.log(`Testing ${currentPattern}, ${currentPattern.length}, ${remainder.length}`)
        if (!nextMatchResult.success) return false;

        remainder = nextMatchResult.remainder;
        currentPattern = nextMatchResult.newPattern;
    }

    return true;
}

interface PartialPatternMatch {
    success: boolean;
    remainder: string;
    newPattern: string;
}
const matchPatternAtStart = (remainder: string, pattern: string): PartialPatternMatch => {
    let ix = 0;
    let newPattern = ''
    while (ix < remainder.length && ix < pattern.length) {
        if (remainder[ix] === '?') {
            newPattern += pattern[ix];
        } else if (pattern[ix] === '?') {
            newPattern += remainder[ix];
        } else if (pattern[ix] !== remainder[ix]) {
            return { success: false, remainder, newPattern }
        } else {
            newPattern += pattern[ix];
        }

        ix++;
    }
    const newRemainder = remainder.substring(pattern.length);
    return { success: true, remainder: newRemainder, newPattern };
}

const parseInput = (inputPath: string) => {
    const data = fs.readFileSync(inputPath, 'utf8');
    const lines: string[] = data.split("\n");

    const result = [];

    for (const line of lines) {
        result.push(line);
    }

    return result;
}

run();
