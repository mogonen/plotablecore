import type {
  Asset,
  GraphActionNode,
  GraphAssetNode,
  GraphEdge,
  GraphNode,
  ID,
  OrderedAction,
} from "../types.js";

export class StoryGraph {
  readonly nodes = new Map<ID, GraphNode>();
  readonly edges = new Map<ID, GraphEdge>();
  readonly outgoing = new Map<ID, GraphEdge[]>();
  readonly incoming = new Map<ID, GraphEdge[]>();

  addActionNode(action: OrderedAction): GraphActionNode {
    const node: GraphActionNode = { kind: "action", id: action.id, action };
    this.nodes.set(action.id, node);
    return node;
  }

  addAssetNode(asset: Asset): GraphAssetNode {
    const node: GraphAssetNode = { kind: "asset", id: asset.id, asset };
    this.nodes.set(asset.id, node);
    return node;
  }

  addEdge(edge: GraphEdge): void {
    this.edges.set(edge.id, edge);

    const out = this.outgoing.get(edge.from);
    if (out) out.push(edge);
    else this.outgoing.set(edge.from, [edge]);

    const incoming = this.incoming.get(edge.to);
    if (incoming) incoming.push(edge);
    else this.incoming.set(edge.to, [edge]);
  }

  getNode(id: ID): GraphNode | undefined {
    return this.nodes.get(id);
  }

  getOutgoing(id: ID): GraphEdge[] {
    return this.outgoing.get(id) ?? [];
  }

  getIncoming(id: ID): GraphEdge[] {
    return this.incoming.get(id) ?? [];
  }

  getNeighbors(id: ID): GraphNode[] {
    const ids = new Set<ID>();
    for (const edge of this.getOutgoing(id)) ids.add(edge.to);
    for (const edge of this.getIncoming(id)) ids.add(edge.from);
    return [...ids]
      .map((nodeId) => this.nodes.get(nodeId))
      .filter((value): value is GraphNode => Boolean(value));
  }
}
