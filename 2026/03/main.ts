import * as path from 'path';
import * as fs from 'fs';
import { Coord, parseArea } from '../lib/area';

const __dirname = path.dirname(new URL(import.meta.url).pathname);
const inputPath = path.join(__dirname, 'input.txt');
const inputTestPath = path.join(__dirname, 'test1.txt');

const TREE = '#';
const run = async () => {
    // const area = parseInput(inputTestPath);
    const area = parseInput(inputPath);

    const maxY = area.length - 1;
    const maxX = area[0]!.length - 1;

    let squares = 0;

    for (let y = 0; y <= maxY; y++) {
        for (let x = 0; x <= maxX; x++) {
            if (area[y]![x] !== TREE) continue;

            const farCorner: Coord = [y + 1, x + 1];
            while (farCorner[0] <= maxY && farCorner[1] <= maxX) {

                const allEdges = [farCorner];
                allEdges.push([y, farCorner[1]], [farCorner[0], x]);

                const foundAll = allEdges.every(corner => area[corner[0]]![corner[1]] === TREE);

                if (foundAll) {
                    squares++;
                }

                console.log(`Tree [${y}, ${x}] - checking ${allEdges} - ${foundAll}`)

                farCorner[0]++;
                farCorner[1]++;
            }
        }
    }

    console.log(squares)
}

const parseInput = (inputPath: string) => {
    const data = fs.readFileSync(inputPath, 'utf8');

    return parseArea(data);
}

run();
