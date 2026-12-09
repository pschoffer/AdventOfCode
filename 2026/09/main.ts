import * as path from 'path';
import * as fs from 'fs';
import { ALL_DIRECTIONS, applyAdjustment, Coord, DIR_ADJUSTMENT, Direction, isOutOfBound } from '../lib/area';

const __dirname = path.dirname(new URL(import.meta.url).pathname);
const inputPath = path.join(__dirname, 'input.txt');
const inputTestPath = path.join(__dirname, 'test1.txt');
const inputTest2Path = path.join(__dirname, 'test2.txt');

const run = async () => {
    // const input = parseInput(inputTestPath);
    // const input = parseInput(inputTest2Path);
    const input = parseInput(inputPath);


    let newPoints: Coord[] = [];
    do {
        newPoints = deduceMissing(input);
    } while (newPoints.length);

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


    console.log(JSON.stringify(timeToPrint, null, 2))
}

const VALID_CONNECTIONS = {
    [Direction.North]: ['.', 'F', '7', '|'],
    [Direction.South]: ['.', 'L', 'J', '|'],
    [Direction.East]: ['.', '7', 'J', '-'],
    [Direction.West]: ['.', 'L', 'F', '-']
}

const TIME_TO_PRINT: Record<string, number> = {
    '|': 2,
    '-': 3,
    'F': 5,
    '7': 7,
    'L': 11,
    'J': 13,
}

const deduceMissing = (input: string[][]): Coord[] => {
    const newCoords: Coord[] = [];
    const maxCoord: Coord = [input.length - 1, input[0]!.length - 1];

    for (let y = 0; y < input.length; y++) {
        for (let x = 0; x < input[0]!.length; x++) {
            if (input[y]![x] !== '.') continue;

            const validDirections: Direction[] = [];
            const mustConnectDirections: Direction[] = [];
            for (const direction of ALL_DIRECTIONS) {
                const point = applyAdjustment([y, x], DIR_ADJUSTMENT[direction]);

                if (isOutOfBound(point, maxCoord)) continue;

                const pointItem = input[point[0]!]![point[1]!]!;
                if (VALID_CONNECTIONS[direction].includes(pointItem)) {
                    validDirections.push(direction);
                    if (pointItem !== '.') {
                        mustConnectDirections.push(direction);
                    }
                }
            }

            let directionsToConnect = validDirections;
            if (mustConnectDirections.length === 2) {
                directionsToConnect = mustConnectDirections;
            }

            if (directionsToConnect.length === 2) {
                newCoords.push([y, x]);
                let newConnection = '-'
                if (directionsToConnect.includes(Direction.West) && directionsToConnect.includes(Direction.East)) {
                    newConnection = '-';
                } else if (directionsToConnect.includes(Direction.North) && directionsToConnect.includes(Direction.South)) {
                    newConnection = '|'
                } else if (directionsToConnect.includes(Direction.South) && directionsToConnect.includes(Direction.East)) {
                    newConnection = 'F'
                } else if (directionsToConnect.includes(Direction.South) && directionsToConnect.includes(Direction.West)) {
                    newConnection = '7'
                } else if (directionsToConnect.includes(Direction.North) && directionsToConnect.includes(Direction.East)) {
                    newConnection = 'L'
                } else {
                    newConnection = 'J'
                }
                input[y]![x] = newConnection;
            }
        }
    }
    return newCoords;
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
