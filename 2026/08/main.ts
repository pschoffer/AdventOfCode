import * as path from 'path';
import * as fs from 'fs';

const __dirname = path.dirname(new URL(import.meta.url).pathname);
const inputPath = path.join(__dirname, 'input.txt');
const inputTestPath = path.join(__dirname, 'test1.txt');

const run = async () => {
    // const seed = 'abcde'; const start = 60; const length = 8;
    const seed = 'scqtfwkp'; const start = 1324; const length = 16;

    const passString: string[] = [];
    for (const letter of seed) {
        passString.push(letter)
    }

    const neededLength = start + length + 1;

    let n = 1;
    while (passString.length < neededLength) {
        const startIndex = n - 1;
        const endIndex = startIndex + n - 1;
        for (let index = endIndex; index >= startIndex; index--) {
            passString.push(passString[index]!)
        }

        n++;
    }

    const password = passString.join('').substring(start - 1, start + length - 1)

    console.log(password);

}


run();
