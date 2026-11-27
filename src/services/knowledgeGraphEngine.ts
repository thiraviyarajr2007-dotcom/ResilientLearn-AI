import type {
  ConceptNode,
  ConceptRelationship,
  MasteryState,
  QuizAttempt,
  ReviewEvent,
} from '../types/domain';

/**
 * Sparse Adjacency-List Knowledge DNA Graph Engine.
 * Supports BFS prerequisite traversal, explicit cycle detection, and evidence-based mastery.
 */
export class KnowledgeGraphEngine {
  private readonly nodes = new Map<string, ConceptNode>();
  private readonly adj = new Map<string, ConceptRelationship[]>();
  private readonly reverseAdj = new Map<string, ConceptRelationship[]>();

  constructor(initialNodes: readonly ConceptNode[] = [], edges: readonly ConceptRelationship[] = []) {
    for (const node of initialNodes) {
      this.nodes.set(node.id, { ...node });
      this.adj.set(node.id, []);
      this.reverseAdj.set(node.id, []);
    }
    for (const edge of edges) {
      this.addEdge(edge);
    }
  }

  addNode(node: ConceptNode): void {
    this.nodes.set(node.id, { ...node });
    if (!this.adj.has(node.id)) this.adj.set(node.id, []);
    if (!this.reverseAdj.has(node.id)) this.reverseAdj.set(node.id, []);
  }

  addEdge(edge: ConceptRelationship): void {
    if (!this.adj.has(edge.fromId)) this.adj.set(edge.fromId, []);
    if (!this.reverseAdj.has(edge.toId)) this.reverseAdj.set(edge.toId, []);
    this.adj.get(edge.fromId)!.push(edge);
    this.reverseAdj.get(edge.toId)!.push(edge);
  }

  getNode(id: string): ConceptNode | undefined {
    return this.nodes.get(id);
  }

  /**
   * BFS traversal to collect all prerequisite ancestors of a concept.
   * Time complexity: O(V + E).
   */
  getPrerequisites(conceptId: string): ConceptNode[] {
    const visited = new Set<string>([conceptId]);
    const queue: string[] = [conceptId];
    const result: ConceptNode[] = [];

    while (queue.length > 0) {
      const curr = queue.shift()!;
      const incoming = this.reverseAdj.get(curr) ?? [];
      for (const edge of incoming) {
        if (edge.type !== 'prerequisite') continue;
        if (!visited.has(edge.fromId)) {
          visited.add(edge.fromId);
          queue.push(edge.fromId);
          const node = this.nodes.get(edge.fromId);
          if (node) result.push(node);
        }
      }
    }
    return result;
  }

  /**
   * Detects cycles in prerequisite edges using 3-color DFS (0=unvisited, 1=visiting, 2=done).
   * Time complexity: O(V + E).
   */
  detectPrerequisiteCycles(): string[][] {
    const state = new Map<string, 0 | 1 | 2>();
    const stack: string[] = [];
    const cycles: string[][] = [];

    const dfs = (u: string) => {
      state.set(u, 1);
      stack.push(u);
      for (const edge of this.adj.get(u) ?? []) {
        if (edge.type !== 'prerequisite') continue;
        const v = edge.toId;
        const vState = state.get(v) ?? 0;
        if (vState === 1) {
          const idx = stack.indexOf(v);
          cycles.push([...stack.slice(idx), v]);
        } else if (vState === 0) {
          dfs(v);
        }
      }
      stack.pop();
      state.set(u, 2);
    };

    for (const id of this.nodes.keys()) {
      if ((state.get(id) ?? 0) === 0) {
        dfs(id);
      }
    }
    return cycles;
  }

  /**
   * Derives mastery strictly from real QuizAttempt and ReviewEvent evidence.
   * Unassessed concepts remain 'unassessed'.
   */
  recomputeMasteryFromEvidence(
    conceptId: string,
    attempts: readonly QuizAttempt[],
    reviews: readonly ReviewEvent[]
  ): ConceptNode | undefined {
    const node = this.nodes.get(conceptId);
    if (!node) return undefined;

    const evidenceCount = attempts.length + reviews.length;
    if (evidenceCount === 0) {
      const updated: ConceptNode = {
        ...node,
        masteryState: 'unassessed',
        masteryScore: 0,
        evidenceCount: 0,
      };
      this.nodes.set(conceptId, updated);
      return updated;
    }

    const quizAvg =
      attempts.length > 0
        ? attempts.reduce((acc, a) => acc + a.scorePercent, 0) / attempts.length
        : null;
    const reviewAvg =
      reviews.length > 0
        ? (reviews.reduce((acc, r) => acc + (r.rating / 4) * 100, 0) / reviews.length)
        : null;

    const score = Math.round(
      quizAvg !== null && reviewAvg !== null
        ? quizAvg * 0.6 + reviewAvg * 0.4
        : (quizAvg ?? reviewAvg ?? 0)
    );

    const masteryState: MasteryState =
      score >= 85
        ? 'demonstrated'
        : score >= 65
          ? 'developing'
          : score >= 40
            ? 'needs-practice'
            : 'learning';

    const updated: ConceptNode = {
      ...node,
      masteryState,
      masteryScore: score,
      evidenceCount,
    };
    this.nodes.set(conceptId, updated);
    return updated;
  }

  getWeakConcepts(threshold = 65): ConceptNode[] {
    const weak: ConceptNode[] = [];
    for (const node of this.nodes.values()) {
      if (node.evidenceCount > 0 && node.masteryScore < threshold) {
        weak.push(node);
      }
    }
    weak.sort((a, b) => a.masteryScore - b.masteryScore);
    return weak;
  }
}
