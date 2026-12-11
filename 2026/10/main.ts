import * as path from 'path';
import * as fs from 'fs';
import { ALL_DIRECTIONS, applyAdjustment, Coord, DIR_ADJUSTMENT, doesCoordMatch, findElements, getManhatenDistance, isOutOfBound, printCoord } from '../lib/area';

const __dirname = path.dirname(new URL(import.meta.url).pathname);
const inputPath = path.join(__dirname, 'input.txt');
const inputTestPath = path.join(__dirname, 'test1.txt');

const run = async () => {
    const input = parseInput(inputTestPath);
    // const input = parseInput(inputPath);

    let result = 1;
    for (const area of input) {
        const areaSteps = countStepsPerArea(area);
        console.log("Area steps: ", areaSteps);

        result *= areaSteps;
    }

    console.log(JSON.stringify(result, null, 2))
}

const countStepsPerArea = (area: string[][]): number => {

    const robots = findElements(area, /@/);
    const savePoints = findElements(area, /S/);


    const firstPath: Path = {
        steps: 0,
        estimate: getManhatenDistanceToSavePoints(robots, savePoints),
        currentCoords: robots,
        savePoints,
    }
    const paths: Path[] = [firstPath];
    const visited: Record<string, number> = {};
    const robotSteps = countStepsForRobot(area, visited, paths);



    return robotSteps;
}

const getManhatenDistanceToSavePoints = (robots: Coord[], savePoints: Coord[]) => {
    let totalDistance = 0;
    for (let ix = 0; ix < robots.length; ix++) {
        const robot = robots[ix]!
        const savePoint = savePoints[ix]!
        totalDistance += getManhatenDistance(robot, savePoint);
    }
    return totalDistance;
}

interface Path {
    steps: number;
    estimate: number;
    currentCoords: Coord[];
    savePoints: Coord[];
}

const getPathKey = (coords: Coord[]) => {
    let finalKey = '';

    for (const current of coords) {
        finalKey += printCoord(current);

    }
    return finalKey;
}

const countStepsForRobot = (area: string[][], visited: Record<string, number>, paths: Path[]) => {
    while (paths.length) {
        paths.sort((a, b) => (a.steps + a.estimate) - (b.steps + b.estimate))

        const path = paths.shift()!;
        const currentKey = getPathKey(path.currentCoords);

        if (!visited[currentKey] || visited[currentKey] > path.steps) {
            visited[currentKey] = path.steps;

            for (const dir of ALL_DIRECTIONS) {
                const adjustment = DIR_ADJUSTMENT[dir];
                const newCurrentPoints: Coord[] = []

                let savedRobots = 0;
                for (const currentCoord of path.currentCoords) {
                    const newCoord = applyAdjustment(currentCoord, adjustment);

                    const item = area[newCoord[0]]![newCoord[1]]
                    if (item === '#') {
                        newCurrentPoints.push(currentCoord)
                    } else {
                        newCurrentPoints.push(newCoord);
                        if (item === 'S') {
                            savedRobots++;
                        }
                    }
                }

                const newSteps = path.steps + 1;
                const newPointsKey = getPathKey(newCurrentPoints);

                if (visited[newPointsKey] && visited[newPointsKey] <= newSteps) continue;

                if (savedRobots === path.currentCoords.length) return newSteps;

                paths.push({
                    currentCoords: newCurrentPoints,
                    steps: newSteps,
                    estimate: getManhatenDistanceToSavePoints(newCurrentPoints, path.savePoints),
                    savePoints: path.savePoints,
                })
            }
        }
    }
    throw Error("No error")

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
