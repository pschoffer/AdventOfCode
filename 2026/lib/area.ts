export const parseArea = (input: string) => {
    const rows = input.split("\n")
        .filter(row => !!row)
        .map(row => row.split(''));
    return rows;
}

export type Coord = [number, number];