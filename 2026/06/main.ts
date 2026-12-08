import * as path from 'path';
import * as fs from 'fs';
import { applyAdjustment, Coord, doesCoordMatch, getDistance, printCoord } from '../lib/area';

const __dirname = path.dirname(new URL(import.meta.url).pathname);
const inputPath = path.join(__dirname, 'input.txt');
const inputTestPath = path.join(__dirname, 'test1.txt');

const run = async () => {
    // const path = inputTestPath; const targetCoords: Coord[] = [[11, 20], [10, 22], [12, 20]]; const testId = 7;
    const path = inputPath; const targetCoords: Coord[] = [[47, 30], [29, 59], [56, 35]]; const testId = 2026;

    const input = parseInput(path);

    const startNodeIds = Object.values(input).filter(node => node.connections.size === 2)!.map(node => node.id);

    for (const startNodeId of startNodeIds) {
        for (const lower of [true, false]) {

            console.log(`Start Node [Lower: ${lower}] `, startNodeId);

            const freshInput = parseInput(path);
            createNodeArea(freshInput, freshInput[startNodeId]!, lower);

            const diffs = targetCoords.map((expected, ix) => {
                const currentNode = freshInput[ix + 1]!
                const currentLocation = currentNode.location!;
                return getDistance(expected, currentLocation)
            });

            console.log(diffs.map(printCoord).join(' '));
            if (doesCoordMatch(diffs[0], diffs[1]!) && doesCoordMatch(diffs[0], diffs[2]!)) {
                const testNodeLocation = freshInput[testId]!.location!
                const expectedLocation = applyAdjustment(testNodeLocation, diffs[0]!);
                console.log(`Found it! - ${testId}: ${printCoord(expectedLocation)}`);
                return;
            }
        }
    }
}

const createNodeArea = (input: Record<number, Node>, startNode: Node, lower: boolean): Record<number, Record<number, Node>> => {
    startNode!.location = [0, 0];
    const nodeArea: Record<number, Record<number, Node>> = {};
    const addNodeToArea = (node: Node) => {
        const location = node.location!
        if (!nodeArea[location[0]]) {
            nodeArea[location[0]] = {}
        }
        nodeArea[location[0]]![location[1]] = node;
    }
    addNodeToArea(startNode)

    nodeArea[0] = {}
    nodeArea[0][0] = startNode;

    let direction: Coord = [0, 1];
    let currentNode = startNode!;
    let maxCoord: Coord = [0, 0];
    while (true) {
        const nextEdgeNodes = [...currentNode.connections]
            .map(id => input[id]!)
            .filter(node => node.connections.size < 4)
            .filter(node => !node.location);

        if (!nextEdgeNodes.length) break;

        nextEdgeNodes.sort((a, b) => lower ? (a.id - b.id) : (b.id - a.id))
        const nextEdgeNode = nextEdgeNodes[0]!;

        nextEdgeNode.location = applyAdjustment(currentNode.location!, direction);
        addNodeToArea(nextEdgeNode);

        currentNode = nextEdgeNode;

        if (nextEdgeNode.connections.size === 2) {
            if (doesCoordMatch(direction, [0, 1])) {
                direction = [1, 0]
            } else if (doesCoordMatch(direction, [1, 0])) {
                direction = [0, -1]
                maxCoord = currentNode.location!
            } else if (doesCoordMatch(direction, [0, -1])) {
                direction = [-1, 0];
            } else {
                break;
            }
        }
    }

    for (let y = 1; y < maxCoord[0]; y++) {
        let currentNode = nodeArea[y]![0]!
        for (let x = 1; x < maxCoord[1]; x++) {
            const candidates = [...currentNode.connections]
                .map(id => input[id]!)
                .filter(node => !node?.location)

            for (const candidate of candidates) {
                const hasMatchingConnection = [...candidate.connections].map(id => input[id]!).some(node => doesCoordMatch(node.location, [y - 1, x]))
                if (hasMatchingConnection) {
                    candidate.location = [y, x];
                    addNodeToArea(candidate);
                    currentNode = candidate;
                    break;
                }
            }
        }
    }

    return nodeArea;
}

const parseInput = (inputPath: string) => {
    const data = fs.readFileSync(inputPath, 'utf8');
    const lines: string[] = data.split("\n");

    const result = [];

    const nodes: Record<number, Node> = {};
    for (const line of lines) {
        const [fromString, toString] = line.split('-');
        const from = Number(fromString);
        const tos = toString!.split(',').map(Number);

        ensureNodeExist(nodes, from)

        for (const to of tos) {
            nodes[from]!.connections.add(to);
            ensureNodeExist(nodes, to)
            nodes[to]!.connections.add(from);
        }


    }

    return nodes;
}

const ensureNodeExist = (nodes: Record<number, Node>, id: number) => {
    if (!nodes[id]) {
        nodes[id] = {
            id: id,
            connections: new Set()
        }
    }
}

interface Node {
    id: number,
    connections: Set<number>,
    location?: Coord
}

run();
