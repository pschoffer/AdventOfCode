import * as path from 'path';
import * as fs from 'fs';

const __dirname = path.dirname(new URL(import.meta.url).pathname);
const inputPath = path.join(__dirname, 'input.txt');
const inputTestPath = path.join(__dirname, 'test1.txt');

const WAYPOINT_ORDER = ['r', 'o', 'y', 'g', 'b', 'v']
const WAYPOINT_TO_INDEX: Record<string, number> = {};
for (let ix = 0; ix < WAYPOINT_ORDER.length; ix++) {
    const element = WAYPOINT_ORDER[ix] || '';
    WAYPOINT_TO_INDEX[element] = ix;
}


const run = async () => {
    // const input = parseInput(inputTestPath);
    const input = parseInput(inputPath);

    const remainingInstructionCounts: Record<string, number> = {}
    for (const instr of input) {
        if (!remainingInstructionCounts[instr]) remainingInstructionCounts[instr] = 0;
        remainingInstructionCounts[instr]++;
    }
    let remainingInstructions = getRemainingInstr(remainingInstructionCounts)

    let robotIx = 0;
    let totalDistance = 0;
    const lenght = WAYPOINT_ORDER.length;
    let instructionOrder = ''

    while (remainingInstructions.length) {
        let nextInstr = '';
        let nextInstrDistance = 0;
        for (const candidateInst of remainingInstructions) {
            const targetIx = WAYPOINT_TO_INDEX[candidateInst] || 0;
            const instrDistance = getDistance(robotIx, targetIx, lenght);
            if (instrDistance > nextInstrDistance) {
                nextInstrDistance = instrDistance;
                nextInstr = candidateInst;
            }
        }
        totalDistance += nextInstrDistance;
        robotIx = WAYPOINT_TO_INDEX[nextInstr] || 0;
        instructionOrder += nextInstr;

        remainingInstructionCounts[nextInstr]!--;
        remainingInstructions = getRemainingInstr(remainingInstructionCounts);
    }


    console.log(totalDistance)
}

const getDistance = (currIx: number, targetIx: number, lenght: number) => {
    if (targetIx > currIx) {
        return targetIx - currIx;
    } else {
        return lenght - currIx + targetIx;
    }
}

const getRemainingInstr = (remainingInstructionCounts: Record<string, number>) => Object.keys(remainingInstructionCounts).filter(instr => (remainingInstructionCounts[instr] || 0) > 0)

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
