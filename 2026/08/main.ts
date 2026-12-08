import * as path from 'path';
import * as fs from 'fs';

const __dirname = path.dirname(new URL(import.meta.url).pathname);
const inputPath = path.join(__dirname, 'input.txt');
const inputTestPath = path.join(__dirname, 'test1.txt');

const run = async () => {
    // const seed = 'abcde'; const start = 60; const length = 8;
    const seed = 'scqtfwkp'; const start = 1324; const length = 16;

    const realStart = 100000000000000 + start;


    interface Iter {
        n: number;
        startIx: number;
        endIx: number;
    }
    let maxIx = seed.length - 1;
    let n = 1;
    const iterations: Iter[] = []
    while (maxIx < realStart + length) {
        const newIter: Iter = {
            n,
            startIx: maxIx + 1,
            endIx: maxIx + 1 + n - 1
        };
        iterations.push(newIter);

        maxIx = newIter.endIx;
        n++;
    }

    const findLetter = (ixToFind: number) => {
        let iteratinIx = iterations.length - 1;
        while (ixToFind > seed.length - 1) {
            const iteration = iterations[iteratinIx]!
            if (ixToFind >= iteration.startIx) {
                const diff = iteration.endIx - ixToFind;
                ixToFind = iteration.n - 1 + diff;
            }
            iteratinIx--;
        }
        return seed[ixToFind];
    }


    let result = ''
    for (let ixToFind = realStart - 1; ixToFind < realStart - 1 + length; ixToFind++) {
        result += findLetter(ixToFind);
        console.log('tmp ' + result)
    }


    console.log(result)
}



run();
