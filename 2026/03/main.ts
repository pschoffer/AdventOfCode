import * as path from 'path';
import * as fs from 'fs';
import { Coord, parseArea } from '../lib/area';

const __dirname = path.dirname(new URL(import.meta.url).pathname);
const inputPath = path.join(__dirname, 'input.txt');
const inputTestPath = path.join(__dirname, 'test1.txt');

const TREE = '#';
const run = async () => {
    const area = parseInput(inputTestPath);
    // const area = parseInput(inputPath);

    const maxY = area.length - 1;
    const maxX = area[0]!.length - 1;
    const maxCoord: Coord = [maxY, maxX];

    let squares = 0;

    for (let y = 0; y <= maxY; y++) {
        for (let x = 0; x <= maxX; x++) {
            if (area[y]![x] !== TREE) continue;

            let farCornerY = y + 1;
            let farCornerMinX = Math.max(x - 1, 0);
            let farCornerMaxX = Math.min(maxX, x + 1);

            while (farCornerY <= maxY) {
                console.log(`Tree ${y}, ${x} - checking ${farCornerY}, ${farCornerMinX} - ${farCornerMaxX}`);
                for (let candX = farCornerMinX; candX <= farCornerMaxX; candX++) {
                    if (area[farCornerY]![candX] !== TREE) continue;


                    // const element = array[candX];

                }

                farCornerY++;
                farCornerMinX = Math.max(farCornerMinX - 1, 0);
                farCornerMaxX = Math.min(maxX, farCornerMaxX + 1);
            }
        }
    }

    console.log(squares)
}


function applyAdjustment<T extends (number[])>(source: T, adjustment: T): T {
    const newCoord = [...source] as T;
    for (let axIx = 0; axIx < source.length; axIx++) {
        newCoord[axIx] = source[axIx]! + adjustment[axIx]!;
    }
    return newCoord;
}

const isOutOfBound = (test: number[], max: number[]) => {
    for (let axIx = 0; axIx < test.length; axIx++) {
        if (test[axIx]! < 0 || test[axIx]! > max[axIx]!) return true;
    }
    return false;
}

const parseInput = (inputPath: string) => {
    const data = fs.readFileSync(inputPath, 'utf8');

    return parseArea(data);
}

run();
