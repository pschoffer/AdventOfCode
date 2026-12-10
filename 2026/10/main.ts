import * as path from 'path';
import * as fs from 'fs';
import { ALL_DIRECTIONS, applyAdjustment, Coord, DIR_ADJUSTMENT, doesCoordMatch, findElements, getManhatenDistance, isOutOfBound, printCoord } from '../lib/area';

const __dirname = path.dirname(new URL(import.meta.url).pathname);
const inputPath = path.join(__dirname, 'input.txt');
const inputTestPath = path.join(__dirname, 'test1.txt');

const run = async () => {
    // const input = parseInput(inputTestPath);
    const input = parseInput(inputPath);

    let result = 1;
    for (const area of input) {
        const areaSteps = countStepsPerArea(area);
        console.log("Area steps: ", areaSteps);

        result *= areaSteps;
    }

    console.log(JSON.stringify(result, null, 2))
}

const countStepsPerArea = (area: string[][]): number => {
    let steps = 0;

    const robots = findElements(area, /@/);
    const savePoints = findElements(area, /S/);

    for (let ix = 0; ix < robots.length; ix++) {
        const robot = robots[ix]!
        const savePoint = savePoints[ix]!

        const firstPath: Path = {
            distance: 0,
            estimate: getManhatenDistance(robot, savePoint),
            currentCoord: robot,
        }
        const paths: Path[] = [firstPath];
        const visited: Record<string, number> = {};
        const robotSteps = countStepsForRobot(area, savePoint, visited, paths);
        steps += robotSteps;

    }


    return steps;
}

interface Path {
    distance: number;
    estimate: number;
    currentCoord: Coord;
}

const countStepsForRobot = (area: string[][], to: Coord, visited: Record<string, number>, paths: Path[]) => {
    if (!paths.length) throw Error("Wooooh");
    paths.sort((a, b) => (a.distance + a.estimate) - (b.distance + b.estimate))

    const maxCoord = [area.length - 1, area[0]!.length - 1];

    const path = paths.shift()!;
    const currentKey = printCoord(path.currentCoord);

    if (!visited[currentKey] || visited[currentKey] > path.distance) {
        visited[currentKey] = path.distance;

        for (const dir of ALL_DIRECTIONS) {
            const candidatePoint = applyAdjustment(path.currentCoord, DIR_ADJUSTMENT[dir]);
            const newDistance = path.distance + 1;
            const pointKey = printCoord(candidatePoint);

            if (isOutOfBound(candidatePoint, maxCoord)) continue;
            if (area[candidatePoint[0]]![candidatePoint[1]] === '#') continue;
            if (visited[pointKey] && visited[pointKey] <= newDistance) continue;

            if (doesCoordMatch(candidatePoint, to)) return newDistance;

            paths.push({
                currentCoord: candidatePoint,
                distance: newDistance,
                estimate: getManhatenDistance(candidatePoint, to),
            })
        }


    }

    return countStepsForRobot(area, to, visited, paths);
}


const parseInput = (inputPath: string) => {
    const data = fs.readFileSync(inputPath, 'utf8');
    const lines: string[] = data.split("\n");


    const areas: string[][][] = [];
    let currentArea: string[][] = [];
    areas.push(currentArea);

    for (const line of lines) {
        if (line === '') {
            currentArea = [];
            areas.push(currentArea);
            continue;
        }

        currentArea.push(line.split(''));
    }

    return areas;
}

run();
