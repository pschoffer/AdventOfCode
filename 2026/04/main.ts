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

    const instructionCounts = input.map(getMinInstructionCount);

    const sum = sumArr(instructionCounts);

    console.log(sum)
}

const getMinInstructionCount = (barCode: string) => {
    const candidatePatterns = [...COLORS];

    while (candidatePatterns.length) {
        const pattern = candidatePatterns.shift()!;
        const patternMatchResult = doesPatternCoverBarCode(barCode, pattern);

        if (patternMatchResult === 'yes') {
            console.log(`Found it ${barCode}, ${pattern}, ${pattern.length}`)
            return pattern.length

        }

        if (patternMatchResult === 'partial') {
            const remainder = barCode.substring(pattern.length, pattern.length + 1);
            if (remainder == '?') {
                const newPatterns = COLORS.map(color => pattern + color);
                candidatePatterns.push(...newPatterns);
            } else {
                candidatePatterns.push(pattern + remainder);
            }
        }

        // console.log(`Testing ${barCode}, ${pattern} => ${patternMatchResult}`)
    }

    return 0;
}


type PatternMatchResult = 'no' | 'yes' | 'partial';
const doesPatternCoverBarCode = (barCode: string, pattern: string): PatternMatchResult => {
    const firstMatchResult = matchPatternAtStart(barCode, pattern);
    if (!firstMatchResult.success) return 'no';

    let remainder = firstMatchResult.remainder;
    while (remainder.length) {
        const nextMatchResult = matchPatternAtStart(remainder, pattern);
        if (!nextMatchResult.success) return 'partial';

        remainder = nextMatchResult.remainder;
    }

    return 'yes';
}

interface PartialPatternMatch {
    success: boolean;
    remainder: string
}
const matchPatternAtStart = (remainder: string, pattern: string): PartialPatternMatch => {
    let ix = 0;
    while (ix < remainder.length && ix < pattern.length) {
        if (pattern[ix] !== remainder[ix] && remainder[ix] !== '?') {
            return {
                success: false,
                remainder,
            }
        }
        ix++;
    }
    const newRemainder = remainder.substring(pattern.length);
    return { success: true, remainder: newRemainder };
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
