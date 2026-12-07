import * as path from 'path';
import * as fs from 'fs';
import { applyAdjustment, Coord, doesCoordMatch } from '../lib/area';

const __dirname = path.dirname(new URL(import.meta.url).pathname);
const inputPath = path.join(__dirname, 'input.txt');
const inputTestPath = path.join(__dirname, 'test1.txt');

const run = async () => {
    // const input = parseInput(inputTestPath);
    const input = parseInput(inputPath);

    const startNode = Object.values(input).find(node => node.connections.size === 2)!;
    const nodeArea = createNodeArea(input, startNode, true);

    const middleCoord: Coord = [(Object.keys(nodeArea).length - 1) / 2, (Object.keys(nodeArea[0]!).length - 1) / 2]


    console.log(nodeArea[middleCoord[0]]![middleCoord[1]])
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
