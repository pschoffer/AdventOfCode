import * as path from 'path';
import * as fs from 'fs';
import { applyAdjustment, Coord, getDistance, parseCoord, printCoord } from '../lib/area';
import { init, Solver } from "z3-solver";

const __dirname = path.dirname(new URL(import.meta.url).pathname);
const inputPath = path.join(__dirname, 'input.txt');
const inputTestPath = path.join(__dirname, 'test1.txt');

const run = async () => {
    const { Context } = await init();
    const { Real, Solver } = new Context("day7");
    const solver = new Solver();

    const data = fs.readFileSync(inputPath, 'utf8');
    const lines: string[] = data.split("\n");

    for (const line of lines) {
        const [id, hint] = line.split(' is ') as [string, string];

        if (hint.startsWith('at')) {
            const coordString = hint.replace('at ', '');
            const coord = parseCoord<Coord>(coordString)

            solver.add(Real.const(`${id}_y`).eq(coord[0]))
            solver.add(Real.const(`${id}_x`).eq(coord[1]))
        } else if (hint.includes('from')) {
            const [distanceString, fromId] = hint.split(' from ');
            const distance = parseCoord<Coord>(distanceString!);

            solver.add(Real.const(`${id}_y`).eq(Real.const(`${fromId}_y`).add(distance[0])))
            solver.add(Real.const(`${id}_x`).eq(Real.const(`${fromId}_x`).add(distance[1])))
        } else if (hint.includes('between')) {
            const [a, b] = hint.replace('between ', '').split(' and ');

            solver.add(Real.const(`${id}_y`).mul(2).eq(Real.const(`${a}_y`).add(Real.const(`${b}_y`))))
            solver.add(Real.const(`${id}_x`).mul(2).eq(Real.const(`${a}_x`).add(Real.const(`${b}_x`))))
        }
    }

    const status = await solver.check();
    console.log(`stats ${status}`)

    const model = solver.model();
    const x = model.eval(Real.const(`X_x`)).toString();
    const y = model.eval(Real.const(`X_y`)).toString();

    console.log(`${status} ${y},${x}`)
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

const parseInput = (inputPath: string, solver: Solver) => {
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
