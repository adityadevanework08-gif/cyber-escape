/**
 * ============================================================================
 * CYBER ESCAPE - CANVAS RENDERERS (BACKGROUND MESH + INTERACTIVE NETWORK MAP)
 * ============================================================================
 */

(function (global) {
  'use strict';

  /**
   * --------------------------------------------------------------------------
   * 1. ANIMATED HOME & GLOBAL NETWORK BACKGROUND
   * --------------------------------------------------------------------------
   */
  class BgNetworkRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.particles = [];
      this.resize();
      this._initParticles();
    }

    resize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = this.width;
      this.canvas.height = this.height;
    }

    _initParticles() {
      const count = Math.min(65, Math.max(28, Math.floor((this.width * this.height) / 24000)));
      this.particles = [];
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          vx: (Math.random() - 0.5) * 0.45,
          vy: (Math.random() - 0.5) * 0.45,
          r: 1.5 + Math.random() * 2,
          hue: Math.random() > 0.4 ? '#00d4ff' : '#a855f7'
        });
      }
    }

    updateAndDraw() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > this.width) p.vx *= -1;
        if (p.y < 0 || p.y > this.height) p.vy *= -1;

        for (let j = i + 1; j < this.particles.length; j++) {
          const q = this.particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 150) {
            const alpha = (1 - dist / 150) * 0.22;
            ctx.strokeStyle = `rgba(0, 212, 255, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = p.hue;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  /**
   * --------------------------------------------------------------------------
   * 2. INTERACTIVE CYBER NETWORK MAP RENDERER
   * --------------------------------------------------------------------------
   */
  class NetworkMapRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.graph = null;
      this.currentNodeId = null;
      this.hoveredNodeId = null;

      // Visual overlays
      this.bfsVisited = new Set();
      this.bfsPath = [];
      this.bfsPathEdges = new Set();
      this.packets = [];
      this.bursts = [];

      // Player animation state
      this.playerAnim = {
        active: false,
        fromId: null,
        toId: null,
        progress: 1
      };

      this.time = 0;
      this.dpr = window.devicePixelRatio || 1;
      this.width = 800;
      this.height = 500;
    }

    setGraph(graph, startNodeId) {
      this.graph = graph;
      this.currentNodeId = startNodeId;
      this.hoveredNodeId = null;
      this.clearBfsOverlay();
      this.playerAnim = { active: false, fromId: startNodeId, toId: startNodeId, progress: 1 };
      this._seedPackets();
    }

    _seedPackets() {
      this.packets = [];
      if (!this.graph) return;
      const edges = this.graph.getAllEdges();
      for (const [u, v] of edges) {
        this.packets.push({
          u,
          v,
          t: Math.random(),
          speed: 0.0025 + Math.random() * 0.003,
          reverse: Math.random() > 0.5
        });
      }
    }

    resize() {
      const parent = this.canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      this.dpr = window.devicePixelRatio || 1;
      this.width = Math.max(300, rect.width);
      this.height = Math.max(260, rect.height);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    _toScreen(node) {
      const padX = Math.max(46, this.width * 0.06);
      const padYTop = 62;
      const padYBot = 46;
      const usableW = this.width - padX * 2;
      const usableH = this.height - padYTop - padYBot;
      return {
        x: padX + node.x * usableW,
        y: padYTop + node.y * usableH
      };
    }

    animatePlayerMove(fromId, toId) {
      this.currentNodeId = toId;
      this.playerAnim = {
        active: true,
        fromId,
        toId,
        progress: 0
      };
    }

    triggerUnlockBurst(nodeId) {
      const node = this.graph && this.graph.getNode(nodeId);
      if (!node) return;
      const pos = this._toScreen(node);
      this.bursts.push({
        x: pos.x,
        y: pos.y,
        radius: 16,
        alpha: 1,
        color: node.type === 'main' ? '#a855f7' : '#00f5d4'
      });
    }

    setBfsOverlay(visitedIds = [], shortestPath = []) {
      this.bfsVisited = new Set(visitedIds);
      this.bfsPath = [...shortestPath];
      this.bfsPathEdges = new Set();
      for (let i = 0; i < shortestPath.length - 1; i++) {
        const a = shortestPath[i];
        const b = shortestPath[i + 1];
        this.bfsPathEdges.add(a < b ? `${a}::${b}` : `${b}::${a}`);
      }
    }

    clearBfsOverlay() {
      this.bfsVisited.clear();
      this.bfsPath = [];
      this.bfsPathEdges.clear();
    }

    getNodeAt(offsetX, offsetY) {
      if (!this.graph) return null;
      const nodes = this.graph.getAllNodes();
      for (let i = nodes.length - 1; i >= 0; i--) {
        const node = nodes[i];
        const pos = this._toScreen(node);
        const hitRadius = node.type === 'main' ? 30 : 24;
        if (Math.hypot(offsetX - pos.x, offsetY - pos.y) <= hitRadius) {
          return node;
        }
      }
      return null;
    }

    draw(dt = 16) {
      this.time += dt * 0.001;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      this._drawCyberGrid(ctx);
      if (!this.graph) return;

      const neighbors = new Set(this.graph.getNeighbors(this.currentNodeId));

      // 1. Draw Edges
      const edges = this.graph.getAllEdges();
      for (const [u, v] of edges) {
        const nodeU = this.graph.getNode(u);
        const nodeV = this.graph.getNode(v);
        if (!nodeU || !nodeV) continue;

        const p1 = this._toScreen(nodeU);
        const p2 = this._toScreen(nodeV);
        const edgeKey = u < v ? `${u}::${v}` : `${v}::${u}`;
        const isBfsEdge = this.bfsPathEdges.has(edgeKey);
        const isAdjacentToPlayer =
          (u === this.currentNodeId && neighbors.has(v)) ||
          (v === this.currentNodeId && neighbors.has(u));

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);

        if (isBfsEdge) {
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 4;
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = 14;
        } else if (isAdjacentToPlayer) {
          ctx.strokeStyle = 'rgba(0, 245, 212, 0.72)';
          ctx.lineWidth = 2.6;
          ctx.shadowColor = '#00f5d4';
          ctx.shadowBlur = 8;
        } else {
          ctx.strokeStyle = 'rgba(0, 212, 255, 0.22)';
          ctx.lineWidth = 1.6;
        }
        ctx.stroke();
        ctx.restore();
      }

      // 2. Animated Data Packets along edges
      for (const pkt of this.packets) {
        pkt.t += pkt.speed;
        if (pkt.t > 1) pkt.t -= 1;

        const nA = this.graph.getNode(pkt.reverse ? pkt.v : pkt.u);
        const nB = this.graph.getNode(pkt.reverse ? pkt.u : pkt.v);
        if (!nA || !nB) continue;

        const p1 = this._toScreen(nA);
        const p2 = this._toScreen(nB);
        const px = p1.x + (p2.x - p1.x) * pkt.t;
        const py = p1.y + (p2.y - p1.y) * pkt.t;

        const edgeKey = pkt.u < pkt.v ? `${pkt.u}::${pkt.v}` : `${pkt.v}::${pkt.u}`;
        const isBfs = this.bfsPathEdges.has(edgeKey);

        ctx.save();
        ctx.fillStyle = isBfs ? '#fde047' : '#00d4ff';
        ctx.shadowColor = isBfs ? '#fbbf24' : '#00d4ff';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(px, py, isBfs ? 3.4 : 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3. Draw Nodes
      for (const node of this.graph.getAllNodes()) {
        this._drawNode(ctx, node, neighbors.has(node.id));
      }

      // 4. Draw Unlock Shockwaves
      for (let i = this.bursts.length - 1; i >= 0; i--) {
        const b = this.bursts[i];
        b.radius += 2.6;
        b.alpha -= 0.024;
        if (b.alpha <= 0) {
          this.bursts.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.strokeStyle = b.color;
        ctx.globalAlpha = b.alpha;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 5. Draw Animated Player Avatar Marker
      this._drawPlayerMarker(ctx);
    }

    _drawCyberGrid(ctx) {
      const step = 44;
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.045)';
      ctx.lineWidth = 1;
      for (let x = 0; x < this.width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, this.height);
        ctx.stroke();
      }
      for (let y = 0; y < this.height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(this.width, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    _drawNode(ctx, node, isNeighbor) {
      const pos = this._toScreen(node);
      const isCurrent = node.id === this.currentNodeId;
      const isHovered = node.id === this.hoveredNodeId;
      const isBfsVisited = this.bfsVisited.has(node.id);
      const isBfsPath = this.bfsPath.includes(node.id);
      const isMain = node.type === 'main';
      const radius = isMain ? 24 : 17;

      // Determine base color palette
      let stroke = '#00d4ff';
      let fill = '#0b183b';
      if (node.locked && isMain) {
        stroke = '#a855f7';
        fill = '#1e103d';
      } else if (node.locked) {
        stroke = '#ff2e63';
        fill = '#2a0b1e';
      } else if (node.type === 'backup') {
        stroke = '#38bdf8';
        fill = '#0c2344';
      } else if (node.type === 'start') {
        stroke = '#10b981';
        fill = '#0a2923';
      }
      if (isCurrent) {
        stroke = '#00f5d4';
      }

      // Outer pulse ring for directly reachable connected nodes
      if (isNeighbor && !isCurrent) {
        const pulse = 0.5 + 0.5 * Math.sin(this.time * 4.5);
        ctx.save();
        ctx.strokeStyle = node.locked ? 'rgba(255, 46, 99, 0.75)' : 'rgba(0, 245, 212, 0.75)';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, radius + 6 + pulse * 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // BFS visited / shortest path halo
      if (isBfsPath || isBfsVisited) {
        ctx.save();
        ctx.strokeStyle = isBfsPath ? '#fbbf24' : 'rgba(251, 191, 36, 0.45)';
        ctx.lineWidth = isBfsPath ? 3.2 : 2;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, radius + 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Rotating reactor ring on Main Server
      if (isMain) {
        ctx.save();
        ctx.translate(pos.x, pos.y);
        ctx.rotate(this.time * 0.9);
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, radius + 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Main Node Circle
      ctx.save();
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = isHovered || isCurrent ? 3.2 : 2.2;
      ctx.shadowColor = stroke;
      ctx.shadowBlur = isHovered || isMain || isCurrent ? 18 : 10;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Inner Node ID / Symbol
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 ${isMain ? 11 : 10}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(node.id, pos.x, pos.y);
      ctx.restore();

      // Lock badge if locked
      if (node.locked) {
        ctx.save();
        ctx.fillStyle = isMain ? '#a855f7' : '#ff2e63';
        ctx.beginPath();
        ctx.arc(pos.x + radius * 0.72, pos.y - radius * 0.72, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = '700 8px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('L', pos.x + radius * 0.72, pos.y - radius * 0.72);
        ctx.restore();
      }

      // Node Label below circle
      ctx.save();
      ctx.fillStyle = isCurrent || isMain ? '#ffffff' : '#9fb6de';
      ctx.font = `600 11px "Rajdhani", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(node.label, pos.x, pos.y + radius + 14);
      ctx.restore();
    }

    _drawPlayerMarker(ctx) {
      if (!this.currentNodeId || !this.graph) return;

      let drawPos = null;
      if (this.playerAnim.active) {
        this.playerAnim.progress = Math.min(1, this.playerAnim.progress + 0.08);
        const fromNode = this.graph.getNode(this.playerAnim.fromId);
        const toNode = this.graph.getNode(this.playerAnim.toId);
        if (fromNode && toNode) {
          const p1 = this._toScreen(fromNode);
          const p2 = this._toScreen(toNode);
          const ease = 1 - Math.pow(1 - this.playerAnim.progress, 3);
          drawPos = {
            x: p1.x + (p2.x - p1.x) * ease,
            y: p1.y + (p2.y - p1.y) * ease
          };
        }
        if (this.playerAnim.progress >= 1) {
          this.playerAnim.active = false;
        }
      }

      if (!drawPos) {
        const cur = this.graph.getNode(this.currentNodeId);
        if (!cur) return;
        drawPos = this._toScreen(cur);
      }

      // Glowing hacker cursor diamond above/around current position
      const bob = Math.sin(this.time * 5) * 3;
      const cx = drawPos.x;
      const cy = drawPos.y - 28 + bob;

      ctx.save();
      ctx.fillStyle = '#00f5d4';
      ctx.shadowColor = '#00f5d4';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(cx, cy + 9);
      ctx.lineTo(cx - 7, cy - 3);
      ctx.lineTo(cx + 7, cy - 3);
      ctx.closePath();
      ctx.fill();

      ctx.font = '700 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('YOU', cx, cy - 8);
      ctx.restore();
    }
  }

  global.CyberRenderers = {
    BgNetworkRenderer,
    NetworkMapRenderer
  };
})(typeof window !== 'undefined' ? window : globalThis);

