/**
 * ============================================================================
 * CYBER ESCAPE - CORE DATA STRUCTURES & ALGORITHMS (DSA)
 * ============================================================================
 * Authentic, non-simulated implementations of:
 *   1. CyberGraph      (Undirected Graph using Adjacency List)
 *   2. NavigationStack (LIFO Stack for player path history & backtracking)
 *   3. CyberQueue      (O(1) FIFO Queue using head-pointer indexing)
 *   4. runBFS          (Breadth-First Search for unweighted shortest path)
 * ============================================================================
 */

(function (global) {
  'use strict';

  /**
   * --------------------------------------------------------------------------
   * 1. GRAPH DATA STRUCTURE (ADJACENCY LIST)
   * --------------------------------------------------------------------------
   * Represents the computer network.
   * - `nodes` maps nodeId -> node metadata (type, locked state, coordinates).
   * - `adjacencyList` maps nodeId -> array of directly connected neighbor IDs.
   */
  class CyberGraph {
    constructor() {
      this.nodes = new Map();
      this.adjacencyList = new Map();
    }

    /**
     * Adds a vertex (computer/server node) to the graph.
     * @param {Object} nodeData - { id, label, type, x, y, locked }
     */
    addNode(nodeData) {
      const node = {
        id: nodeData.id,
        label: nodeData.label,
        type: nodeData.type || 'client', // 'start' | 'client' | 'backup' | 'checkpoint' | 'main'
        x: nodeData.x,
        y: nodeData.y,
        locked: Boolean(nodeData.locked),
        visited: Boolean(nodeData.visited)
      };
      this.nodes.set(node.id, node);
      if (!this.adjacencyList.has(node.id)) {
        this.adjacencyList.set(node.id, []);
      }
    }

    /**
     * Adds an undirected network cable (edge) between two nodes.
     * Updates both adjacency lists so traversal works in both directions.
     */
    addEdge(idA, idB) {
      if (!this.nodes.has(idA) || !this.nodes.has(idB) || idA === idB) {
        return false;
      }
      const neighborsA = this.adjacencyList.get(idA);
      const neighborsB = this.adjacencyList.get(idB);

      if (!neighborsA.includes(idB)) neighborsA.push(idB);
      if (!neighborsB.includes(idA)) neighborsB.push(idA);
      return true;
    }

    /**
     * Returns a shallow copy of adjacent node IDs for the given vertex.
     */
    getNeighbors(id) {
      return [...(this.adjacencyList.get(id) || [])];
    }

    /**
     * Checks whether a direct edge exists between `fromId` and `toId`.
     * Movement in the game is strictly gated by this graph edge check.
     */
    areConnected(fromId, toId) {
      const neighbors = this.adjacencyList.get(fromId);
      return Array.isArray(neighbors) ? neighbors.includes(toId) : false;
    }

    getNode(id) {
      return this.nodes.get(id) || null;
    }

    getAllNodes() {
      return Array.from(this.nodes.values());
    }

    getAllEdges() {
      const edges = [];
      const seen = new Set();
      for (const [u, neighbors] of this.adjacencyList.entries()) {
        for (const v of neighbors) {
          const key = u < v ? `${u}::${v}` : `${v}::${u}`;
          if (!seen.has(key)) {
            seen.add(key);
            edges.push([u, v]);
          }
        }
      }
      return edges;
    }

    isLocked(id) {
      const node = this.nodes.get(id);
      return node ? node.locked : true;
    }

    unlockNode(id) {
      const node = this.nodes.get(id);
      if (node) {
        node.locked = false;
      }
    }

    markVisited(id) {
      const node = this.nodes.get(id);
      if (node) {
        node.visited = true;
      }
    }

    /**
     * Formats the real Adjacency List for display in the DSA Learning Mode.
     */
    formatAdjacencyList() {
      const lines = [];
      for (const [id, neighbors] of this.adjacencyList.entries()) {
        const node = this.nodes.get(id);
        const tag = node && node.locked ? ' [LOCKED]' : '';
        lines.push(`${id.padEnd(4, ' ')} (${node ? node.type : ''})${tag} -> [ ${neighbors.join(', ')} ]`);
      }
      return lines.join('\n');
    }
  }

  /**
   * --------------------------------------------------------------------------
   * 2. STACK DATA STRUCTURE (LIFO - Last In, First Out)
   * --------------------------------------------------------------------------
   * Tracks the player's navigation history.
   * - Traveling to a node executes `push(nodeId)`.
   * - Pressing BACK executes `pop()` and returns the player to `peek()`.
   */
  class NavigationStack {
    constructor() {
      this._items = [];
      this.operationLog = [];
    }

    push(value) {
      this._items.push(value);
      this.operationLog.push(`PUSH(${value}) -> size=${this._items.length}`);
      return this._items.length;
    }

    pop() {
      if (this.isEmpty()) {
        this.operationLog.push('POP() -> UNDERFLOW (empty)');
        return null;
      }
      const popped = this._items.pop();
      this.operationLog.push(`POP() -> ${popped} (new TOP=${this.peek() ?? 'NULL'})`);
      return popped;
    }

    peek() {
      return this._items.length > 0 ? this._items[this._items.length - 1] : null;
    }

    isEmpty() {
      return this._items.length === 0;
    }

    size() {
      return this._items.length;
    }

    /**
     * Returns stack items ordered from BOTTOM to TOP.
     */
    toArray() {
      return [...this._items];
    }

    /**
     * Returns stack items ordered from TOP to BOTTOM (for vertical UI rendering).
     */
    toTopDownArray() {
      return [...this._items].reverse();
    }

    clear() {
      this._items = [];
      this.operationLog = [];
    }
  }

  /**
   * --------------------------------------------------------------------------
   * 3. QUEUE DATA STRUCTURE (FIFO - First In, First Out)
   * --------------------------------------------------------------------------
   * Used by Breadth-First Search (BFS) to explore nodes wave-by-wave.
   * Uses a `_head` pointer and periodic compaction for O(1) amortized dequeue.
   */
  class CyberQueue {
    constructor() {
      this._items = [];
      this._head = 0;
      this.operationLog = [];
    }

    enqueue(value) {
      this._items.push(value);
      this.operationLog.push(`ENQUEUE(${value}) -> size=${this.size()}`);
      return this.size();
    }

    dequeue() {
      if (this.isEmpty()) {
        this.operationLog.push('DEQUEUE() -> UNDERFLOW (empty)');
        return null;
      }
      const value = this._items[this._head];
      this._head += 1;

      // Reclaim memory when head passes half of backing storage
      if (this._head > 32 && this._head * 2 >= this._items.length) {
        this._items = this._items.slice(this._head);
        this._head = 0;
      }

      this.operationLog.push(`DEQUEUE() -> ${value} (size=${this.size()})`);
      return value;
    }

    front() {
      return this.isEmpty() ? null : this._items[this._head];
    }

    isEmpty() {
      return this._head >= this._items.length;
    }

    size() {
      return this._items.length - this._head;
    }

    toArray() {
      return this._items.slice(this._head);
    }

    clear() {
      this._items = [];
      this._head = 0;
      this.operationLog = [];
    }
  }

  /**
   * --------------------------------------------------------------------------
   * 4. BREADTH-FIRST SEARCH (BFS) SHORTEST PATH ALGORITHM
   * --------------------------------------------------------------------------
   * Finds the unweighted shortest path (minimum edges) from `startId` to
   * `targetId` using a real `CyberQueue`.
   *
   * Also records a step-by-step execution trace so the game and DSA Lab
   * can animate every ENQUEUE, DEQUEUE, and parent link discovery.
   *
   * Time Complexity:  O(V + E)
   * Space Complexity: O(V)
   */
  function runBFS(graph, startId, targetId) {
    const queue = new CyberQueue();
    const visited = new Set();
    const parent = new Map();
    const visitedOrder = [];
    const steps = [];

    if (!graph.getNode(startId) || !graph.getNode(targetId)) {
      return { found: false, shortestPath: [], distance: -1, visitedOrder: [], steps: [] };
    }

    visited.add(startId);
    parent.set(startId, null);
    queue.enqueue(startId);
    visitedOrder.push(startId);

    steps.push({
      action: 'ENQUEUE',
      nodeId: startId,
      fromId: null,
      queueSnapshot: queue.toArray(),
      visitedSnapshot: Array.from(visited),
      message: `ENQUEUE(${startId}) as BFS root`
    });

    let found = startId === targetId;

    while (!queue.isEmpty() && !found) {
      const current = queue.dequeue();

      steps.push({
        action: 'DEQUEUE',
        nodeId: current,
        fromId: parent.get(current),
        queueSnapshot: queue.toArray(),
        visitedSnapshot: Array.from(visited),
        message: `DEQUEUE(${current}) — inspecting neighbors [${graph.getNeighbors(current).join(', ')}]`
      });

      const neighbors = graph.getNeighbors(current);
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          parent.set(neighbor, current);
          queue.enqueue(neighbor);
          visitedOrder.push(neighbor);

          steps.push({
            action: 'ENQUEUE',
            nodeId: neighbor,
            fromId: current,
            queueSnapshot: queue.toArray(),
            visitedSnapshot: Array.from(visited),
            message: `Discover ${neighbor} from ${current} -> ENQUEUE(${neighbor})`
          });

          if (neighbor === targetId) {
            found = true;
            steps.push({
              action: 'FOUND',
              nodeId: neighbor,
              fromId: current,
              queueSnapshot: queue.toArray(),
              visitedSnapshot: Array.from(visited),
              message: `TARGET ${targetId} REACHED! Reconstructing shortest path via parent pointers.`
            });
            break;
          }
        }
      }
    }

    // Reconstruct shortest path by walking `parent` pointers backward
    const shortestPath = [];
    if (found) {
      let cursor = targetId;
      while (cursor !== null && cursor !== undefined) {
        shortestPath.push(cursor);
        cursor = parent.get(cursor);
      }
      shortestPath.reverse();
    }

    return {
      found,
      shortestPath,
      distance: found ? shortestPath.length - 1 : -1,
      visitedOrder,
      steps
    };
  }

  /**
   * Finds multiple distinct simple paths from `startId` to `targetId`
   * so the Shortest Path Challenge can present real candidate routes
   * alongside the BFS-verified optimal path.
   */
  function findCandidatePaths(graph, startId, targetId, desiredCount = 3) {
    const bfsResult = runBFS(graph, startId, targetId);
    if (!bfsResult.found) return [];

    const optimalPath = bfsResult.shortestPath;
    const optimalKey = optimalPath.join('->');
    const alternatives = [];
    const seenKeys = new Set([optimalKey]);

    // Bounded DFS to collect valid longer simple paths
    function dfs(current, path, visited) {
      if (alternatives.length >= 12) return;
      if (path.length > optimalPath.length + 5) return;

      if (current === targetId) {
        const key = path.join('->');
        if (!seenKeys.has(key) && path.length > optimalPath.length) {
          seenKeys.add(key);
          alternatives.push([...path]);
        }
        return;
      }

      // Explore neighbors in reverse or varied order to surface longer routes
      const neighbors = graph.getNeighbors(current).slice().reverse();
      for (const next of neighbors) {
        if (!visited.has(next)) {
          visited.add(next);
          path.push(next);
          dfs(next, path, visited);
          path.pop();
          visited.delete(next);
        }
      }
    }

    dfs(startId, [startId], new Set([startId]));

    // Pick distinct-length longer paths if available
    alternatives.sort((a, b) => a.length - b.length);
    const chosen = [optimalPath];
    const usedLengths = new Set([optimalPath.length]);

    for (const alt of alternatives) {
      if (chosen.length >= desiredCount) break;
      if (!usedLengths.has(alt.length)) {
        chosen.push(alt);
        usedLengths.add(alt.length);
      }
    }
    for (const alt of alternatives) {
      if (chosen.length >= desiredCount) break;
      if (!chosen.includes(alt)) {
        chosen.push(alt);
      }
    }

    return chosen;
  }

  // Expose cleanly on window / global (works in browser & Node tests)
  global.CyberDSA = {
    CyberGraph,
    NavigationStack,
    CyberQueue,
    runBFS,
    findCandidatePaths
  };
})(typeof window !== 'undefined' ? window : globalThis);

