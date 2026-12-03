import * as path from 'path';
import * as fs from 'fs';
import { Coord, parseArea } from '../lib/area';

const __dirname = path.dirname(new URL(import.meta.url).pathname);
const inputPath = path.join(__dirname, 'input.txt');
const inputTestPath = path.join(__dirname, 'test1.txt');

const TREE = '#';
const run = async () => {
    //const area = parseInput(inputTestPath);
    const area = parseInput(inputPath);

    const maxY = area.length - 1;
    const maxX = area[0]!.length - 1;
    const maxCoord: Coord = [maxY, maxX];

    let squares = 0;

    for (let y = 0; y <= maxY; y++) {
        for (let x = 0; x <= maxX; x++) {
            if (area[y]![x] !== TREE) continue;

            for (let nextY = y; nextY <= maxY; nextY++) {
                for (let nextX = x + 1; nextX <= maxX; nextX++) {
                    if (area[nextY]![nextX] !== TREE) continue;

                    const firstCorner: Coord = [nextY, nextX];
                    const distance = getDistance(firstCorner, [y, x]) as Coord;

                    const secondCornerAdjust: Coord = [distance[1], -distance[0]];
                    const thirdCornerAdjust: Coord = [-distance[0], -distance[1]];

                    const secondCorner = applyAdjustment(firstCorner, secondCornerAdjust);
                    const thirdCorner = applyAdjustment(secondCorner, thirdCornerAdjust);
                    const remainingCorners = [secondCorner, thirdCorner];


                    const outOfBounds = remainingCorners.some(corner => isOutOfBound(corner, maxCoord));
                    if (outOfBounds) continue;

                    const allTrees = remainingCorners.every(corner => area[corner[0]]![corner[1]] === TREE);
                    if (allTrees) {
                        squares++;
                    }

                    console.log(`[${y}, ${x}] => [${nextY}, ${nextX}] => ${distance}  ${remainingCorners} ${allTrees}`);
                }
            }
        }
    }

    console.log(squares)
}

function getDistance<T extends (number[])>(a: T, b: T): T {
    const dist = [...a] as T;

    for (let axIx = 0; axIx < a.length; axIx++) {
        dist[axIx]! = a[axIx]! - b[axIx]!;
    }

    return dist;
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
