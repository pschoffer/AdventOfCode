import * as path from 'path';
import * as fs from 'fs';
import { applyAdjustment, Coord, getDistance, parseCoord, printCoord } from '../lib/area';

const __dirname = path.dirname(new URL(import.meta.url).pathname);
const inputPath = path.join(__dirname, 'input.txt');
const inputTestPath = path.join(__dirname, 'test1.txt');

const run = async () => {
    // const input = parseInput(inputTestPath);
    const input = parseInput(inputPath);

    const location = findLocation(input, 'SHOVEL');

    console.log(printCoord(location))
}


const findLocation = (instructions: Record<string, Instruction>, id: string): Coord => {
    const instructionHint = instructions[id]!.locationHint;

    console.log(`Looking for ${id} - ${instructionHint}`);

    if (instructionHint.startsWith('at')) {
        const coordString = instructionHint.replace('at ', '');
        return parseCoord(coordString)
    }

    if (instructionHint.includes('from')) {
        const [distanceString, fromId] = instructionHint.split(' from ');
        const distance = parseCoord<Coord>(distanceString!);
        const sourceLocation = findLocation(instructions, fromId!);

        return applyAdjustment(sourceLocation, distance);
    }


    if (instructionHint.includes('between')) {
        const [a, b] = instructionHint.replace('between ', '').split(' and ');
        const locations = [a, b].map(id => findLocation(instructions, id!));

        const distance = getDistance(locations[0]!, locations[1]!)
        const newDistance: Coord = [distance[0] / 2, distance[1] / 2];

        const result = applyAdjustment(locations[0]!, newDistance);
        return result;

    }

    throw Error('You suck!');
}

const parseInput = (inputPath: string) => {
    const data = fs.readFileSync(inputPath, 'utf8');
    const lines: string[] = data.split("\n");

    const instructions: Record<string, Instruction> = {};


    for (const line of lines) {
        const [id, hint] = line.split(' is ');

        instructions[id!] = {
            id: id!,
            locationHint: hint!
        }
    }

    return instructions;
}

interface Instruction {
    id: string,
    locationHint: string
}

run();
