import * as path from 'path';
import * as fs from 'fs';

const __dirname = path.dirname(new URL(import.meta.url).pathname);
const inputPath = path.join(__dirname, 'input.txt');
const inputTestPath = path.join(__dirname, 'test1.txt');

const run = async () => {
    const input = parseInput(inputPath);
    // const input = parseInput(inputTestPath);

    const counts = {} as Record<string, number>;
    for (const type of input) {
        if (!counts[type]) counts[type] = 0;
        counts[type]++
    }

    const sorted = Object.keys(counts).sort((a, b) => {
        const aCount = counts[a] || 0;
        const bCount = counts[b] || 0;
        return bCount - aCount;
    }).map(item => Number(item));

    const result = (sorted[0] || 1) * (sorted[1] || 1) * (sorted[2] || 1);

    console.log(result)
}

const parseInput = (inputPath: string) => {
    const data = fs.readFileSync(inputPath, 'utf8');
    const lines: string[] = data.split("\n");

    const result = [];

    for (const line of lines) {
        result.push(line);
    }

    return result;
}

run();
