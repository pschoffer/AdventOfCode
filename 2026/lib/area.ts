export const parseArea = (input: string) => {
    const rows = input.split("\n")
        .filter(row => !!row)
        .map(row => row.split(''));
    return rows;
}

export type Coord = [number, number];

export function doesCoordMatch<T extends (number[])>(a: T | undefined, b: T) {
    if (!a) return false;

    for (let axIx = 0; axIx < a.length; axIx++) {
        if (a[axIx] !== b[axIx]) return false;
    }
    return true;
}

export function getDistance<T extends (number[])>(a: T, b: T): T {
    const dist = [...a] as T;

    for (let axIx = 0; axIx < a.length; axIx++) {
        dist[axIx]! = b[axIx]! - a[axIx]!;
    }

    return dist;
}

export function getManhatenDistance<T extends (number[])>(a: T, b: T): number {
    let dist = 0;

    for (let axIx = 0; axIx < a.length; axIx++) {
        dist += Math.abs(b[axIx]! - a[axIx]!);
    }

    return dist;
}

export function applyAdjustment<T extends (number[])>(source: T, adjustment: T): T {
    const newCoord = [...source] as T;
    for (let axIx = 0; axIx < source.length; axIx++) {
        newCoord[axIx] = source[axIx]! + adjustment[axIx]!;
    }
    return newCoord;
}

export const isOutOfBound = (test: number[], max: number[]) => {
    for (let axIx = 0; axIx < test.length; axIx++) {
        if (test[axIx]! < 0 || test[axIx]! > max[axIx]!) return true;
    }
    return false;
}

export function printCoord<T extends (number[])>(a: T | undefined) {
    if (!a) return '[]';

    let result = '[' + a.join(',') + ']';
    return result;
}

export function parseCoord<T extends (number[])>(source: string) {
    return source.split(',').map(Number) as T;
}

export enum Direction {
    North,
    South,
    East,
    West,
}

export const DIR_ADJUSTMENT: Record<Direction, Coord> = {
    [Direction.North]: [-1, 0],
    [Direction.South]: [1, 0],
    [Direction.East]: [0, 1],
    [Direction.West]: [0, -1],
}

export const ALL_DIRECTIONS = [Direction.North, Direction.South, Direction.East, Direction.West];

export const findElements = (input: string[][], regExp: RegExp): Coord[] => {
    const elements: Coord[] = [];
    for (let y = 0; y < input.length; y++) {
        for (let x = 0; x < input[0]!.length; x++) {
            if (regExp.test(input[y]?.[x]!)) {
                elements.push([y, x]);
            }
        }
    }
    return elements;
}
