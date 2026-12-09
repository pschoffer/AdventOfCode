import * as path from 'path';
import * as fs from 'fs';
import { ALL_DIRECTIONS, applyAdjustment, Coord, DIR_ADJUSTMENT, Direction, doesCoordMatch, isOutOfBound } from '../lib/area';

const __dirname = path.dirname(new URL(import.meta.url).pathname);
const inputPath = path.join(__dirname, 'input.txt');
const inputTestPath = path.join(__dirname, 'test1.txt');
const inputTest2Path = path.join(__dirname, 'test2.txt');

const run = async () => {
    // const input = parseInput(inputTestPath);
    // const input = parseInput(inputTest2Path);
    const input = parseInput(inputPath);

    const candidates = initCandidates(input);
    const countTarget = countElements(input, /[.\-|FL7J]/);

    const solvedInpit = solveMissing(input, candidates, countTarget, 0);

    const timeToPrint = calculateTimeToPrint(solvedInpit);
    console.log(JSON.stringify(timeToPrint, null, 2))
}


const solveMissing = (input: string[][], candidates: string[][][], target: number, indent: number): string[][] => {
    runDeduction(input, candidates, target)

    const remainingDots = countElements(input, /\./);
    if (remainingDots === 0) {
        return input;
    }
    logIndent('RemainingDots: ' + remainingDots, indent)

    let pointToMakeGuess: Coord | null = null
    for (let y = 0; y < input.length && !pointToMakeGuess; y++) {
        for (let x = 0; x < input[0]!.length && !pointToMakeGuess; x++) {
            if (input[y]![x] === '.') {
                pointToMakeGuess = [y, x]
            }
        }
    }
    if (!pointToMakeGuess) throw Error('missing point')

    const pointCandidates = candidates[pointToMakeGuess[0]]![pointToMakeGuess[1]]!;
    for (const candidate of pointCandidates) {
        const inputCopy = JSON.parse(JSON.stringify(input));
        const candidatesCopy = JSON.parse(JSON.stringify(candidates));

        inputCopy[pointToMakeGuess[0]][pointToMakeGuess[1]] = candidate;
        candidatesCopy[pointToMakeGuess[0]][pointToMakeGuess[1]] = [candidate];

        logIndent(`[${remainingDots}] Guessing ${pointToMakeGuess} - ${candidate}`, indent)
        try {

            testLoop(inputCopy, target, pointToMakeGuess);
            const solvedInput = solveMissing(inputCopy, candidatesCopy, target, indent + 1);

            return solvedInput;
        } catch (e) {
            logIndent('Didnt work: ' + (e as any).message, indent);
        }
    }
    throw Error('Cant be solved');

}


const testLoop = (input: string[][], target: number, start: Coord) => {
    const loopLength = detectLoop(input, start, start, 0);
    if (loopLength && loopLength !== target) {
        throw Error(`loop to small ${loopLength} vs ${target}`)
    }

}
function logIndent(text: string, indent: number) {
    if (indent % 100) return;

    let finalString = ''
    for (let ix = 0; ix < indent; ix++) {
        finalString += ' ';

    }
    finalString += text;
    console.log(finalString)
}

const detectLoop = (input: string[][], current: Coord, start: Coord, currentLength: number, from?: Coord): number | null => {
    const currentItem = input[current[0]]![current[1]]!;
    if (currentItem === '.') return null;

    if (from && doesCoordMatch(current, start)) return currentLength;

    const nextPoints = NEEDED_DIRECTIONS[currentItem]!
        .map(direction => applyAdjustment(current, DIR_ADJUSTMENT[direction]))
        .filter(point => from ? !doesCoordMatch(point, from) : true)

    const nextPoint = nextPoints[0]!;

    return detectLoop(input, nextPoint, start, currentLength + 1, current);
}

const countElements = (input: string[][], regExp: RegExp) => {
    let hitCount = 0;
    for (let y = 0; y < input.length; y++) {
        for (let x = 0; x < input[0]!.length; x++) {
            if (regExp.test(input[y]?.[x]!)) {
                hitCount++;
            }
        }
    }
    return hitCount;
}
const runDeduction = (input: string[][], candidates: string[][][], target: number) => {
    let reductions = 0;
    do {
        reductions = deduceMissing(input, candidates, target);
    } while (reductions);
}

const initCandidates = (input: string[][]) => {
    const candidates: string[][][] = [];
    for (let y = 0; y < input.length; y++) {
        candidates.push([]);
        for (let x = 0; x < input[0]!.length; x++) {
            const currentItem = input[y]![x]!;

            let newCandidates: string[] = [];
            if (currentItem === '.') {
                newCandidates = Object.keys(TIME_TO_PRINT)
            } else if (currentItem === '#') {
                newCandidates = [];
            } else {
                newCandidates = [currentItem]
            }
            candidates[y]!.push(newCandidates)
        }
    }
    return candidates;
}

const calculateTimeToPrint = (input: string[][]) => {
    let timeToPrint = 0;
    for (let y = 0; y < input.length; y++) {
        for (let x = 0; x < input[0]!.length; x++) {

            const item = input[y]![x]
            const base = TIME_TO_PRINT[item!]!
            if (!base) continue;

            const multiplier = (1 + y + 1000 * x);
            const time = base * multiplier;
            timeToPrint += time;
        }
    }
    return timeToPrint;
}
const VALID_CONNECTIONS = {
    [Direction.North]: ['.', 'F', '7', '|'],
    [Direction.South]: ['.', 'L', 'J', '|'],
    [Direction.East]: ['.', '7', 'J', '-'],
    [Direction.West]: ['.', 'L', 'F', '-']
}

const NEEDED_DIRECTIONS: Record<string, Direction[]> = {
    '|': [Direction.North, Direction.South],
    '-': [Direction.East, Direction.West],
    'F': [Direction.South, Direction.East],
    '7': [Direction.West, Direction.South],
    'L': [Direction.North, Direction.East],
    'J': [Direction.North, Direction.West],
}

const TIME_TO_PRINT: Record<string, number> = {
    '|': 2,
    '-': 3,
    'F': 5,
    '7': 7,
    'L': 11,
    'J': 13,
}



const deduceMissing = (input: string[][], candidates: string[][][], target: number): number => {
    const maxCoord: Coord = [input.length - 1, input[0]!.length - 1];
    let reductions = 0;

    for (let y = 0; y < input.length; y++) {
        for (let x = 0; x < input[0]!.length; x++) {
            if (input[y]![x] !== '.') continue;

            const currentCandidates = candidates[y]![x]!;
            const candidatesToRemove: string[] = []

            const validDirections: Direction[] = [];
            const mustConnectDirections: Direction[] = [];
            for (const direction of ALL_DIRECTIONS) {
                const point = applyAdjustment([y, x], DIR_ADJUSTMENT[direction]);

                if (isOutOfBound(point, maxCoord)) continue;

                const pointCandidates = candidates[point[0]!]![point[1]!]!;
                const validConnectionCandidates = pointCandidates.filter(candidate => VALID_CONNECTIONS[direction].includes(candidate));

                if (validConnectionCandidates.length) {
                    validDirections.push(direction);
                    if (validConnectionCandidates.length === pointCandidates.length) {
                        mustConnectDirections.push(direction);
                    }
                }
            }

            for (const candidate of currentCandidates) {
                const neededDirections = NEEDED_DIRECTIONS[candidate] || [];
                for (const neededDirection of neededDirections) {
                    if (!validDirections.includes(neededDirection)) {
                        candidatesToRemove.push(candidate)
                    }
                }

                const notConnectingDirections = ALL_DIRECTIONS.filter(direction => !neededDirections.includes(direction))
                for (const notConnectingDirection of notConnectingDirections) {
                    if (mustConnectDirections.includes(notConnectingDirection)) {
                        candidatesToRemove.push(candidate);
                    }
                }
            }

            if (candidatesToRemove.length) {
                reductions++;
                const newCandidates = currentCandidates.filter(candidate => !candidatesToRemove.includes(candidate))
                candidates[y]![x] = newCandidates
                if (newCandidates.length === 1) {
                    input[y]![x] = newCandidates[0]!

                    testLoop(input, target, [y, x]);
                } else if (newCandidates.length === 0) {
                    throw Error("This attempt no good")
                }
            }
        }
    }
    return reductions;
}

const parseInput = (inputPath: string) => {
    const data = fs.readFileSync(inputPath, 'utf8');
    const lines: string[] = data.split("\n");

    const result = [];

    for (const line of lines) {
        result.push(line.split(''));
    }

    return result;
}

run();
