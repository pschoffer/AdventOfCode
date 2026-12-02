import * as path from 'path';
import * as fs from 'fs';

const __dirname = path.dirname(new URL(import.meta.url).pathname);
const inputPath = path.join(__dirname, 'input.txt');
const inputTestPath = path.join(__dirname, 'test1.txt');

const WAYPOINT_ORDER = ['r', 'o', 'y', 'g', 'b', 'v']

const run = async () => {
    // const input = parseInput(inputTestPath);
    const input = parseInput(inputPath);

    const waypointToIndex: Record<string, number> = {};
    for (let ix = 0; ix < WAYPOINT_ORDER.length; ix++) {
        const element = WAYPOINT_ORDER[ix] || '';
        waypointToIndex[element] = ix;
    }

    let robotIx = 0;
    let totalDistance = 0;
    const lenght = WAYPOINT_ORDER.length;

    for (const target of input) {
        const targetIx = waypointToIndex[target] || 0;
        let distance = 0;
        if (targetIx > robotIx) {
            distance = targetIx - robotIx;
        } else {
            distance = lenght - robotIx + targetIx;
        }

        robotIx = targetIx;
        totalDistance += distance;
    }


    console.log(totalDistance)
}

const parseInput = (inputPath: string) => {
    const data = fs.readFileSync(inputPath, 'utf8');
    const lines: string[] = data.split("\n");

    const result = [];

    for (const line of lines) {
        result.push(line);
    }

    return (result[0] || '').split('');
}

run();
