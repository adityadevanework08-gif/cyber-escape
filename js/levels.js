/**
 * ============================================================================
 * CYBER ESCAPE - LEVEL TOPOLOGIES
 * ============================================================================
 * Defines 3 progressive network levels:
 *   - Level 1 (Beginner):     10 nodes, easy DSA questions
 *   - Level 2 (Intermediate): 15 nodes, medium DSA questions
 *   - Level 3 (Expert):       22 nodes, hard DSA questions
 *
 * Node coordinates (x, y) are normalized [0..1] for responsive rendering.
 * Every level is strictly connected, requires breaching security checkpoints,
 * and offers multiple paths of differing lengths to the Main Server.
 * ============================================================================
 */

(function (global) {
  'use strict';

  const LEVELS = {
    1: {
      id: 1,
      name: 'BEGINNER',
      subtitle: 'Corporate Subnet Alpha',
      difficulty: 'easy',
      hints: 3,
      maxWrong: 5,
      startNode: 'N0',
      mainServer: 'N9',
      nodes: [
        { id: 'N0', label: 'Entry PC',       type: 'start',      x: 0.10, y: 0.50, locked: false },
        { id: 'N1', label: 'Workstation A',  type: 'client',     x: 0.27, y: 0.24, locked: false },
        { id: 'N2', label: 'Workstation B',  type: 'client',     x: 0.27, y: 0.76, locked: false },
        { id: 'N3', label: 'Sec Gate 01',    type: 'checkpoint', x: 0.46, y: 0.20, locked: true },
        { id: 'N4', label: 'Backup Vault',   type: 'backup',     x: 0.44, y: 0.50, locked: false },
        { id: 'N5', label: 'Sec Gate 02',    type: 'checkpoint', x: 0.46, y: 0.80, locked: true },
        { id: 'N6', label: 'Proxy Relay',    type: 'client',     x: 0.65, y: 0.28, locked: false },
        { id: 'N7', label: 'Archive DB',     type: 'backup',     x: 0.65, y: 0.64, locked: false },
        { id: 'N8', label: 'Sec Core 03',    type: 'checkpoint', x: 0.78, y: 0.78, locked: true },
        { id: 'N9', label: 'MAIN SERVER',    type: 'main',       x: 0.89, y: 0.46, locked: true }
      ],
      edges: [
        ['N0', 'N1'], ['N0', 'N2'],
        ['N1', 'N3'], ['N1', 'N4'],
        ['N2', 'N4'], ['N2', 'N5'],
        ['N4', 'N3'], ['N4', 'N5'],
        ['N3', 'N6'],
        ['N5', 'N7'],
        ['N6', 'N7'], ['N6', 'N9'],
        ['N7', 'N8'], ['N7', 'N9'],
        ['N8', 'N9']
      ]
    },

    2: {
      id: 2,
      name: 'INTERMEDIATE',
      subtitle: 'Multi-Branch Firewall Grid',
      difficulty: 'medium',
      hints: 3,
      maxWrong: 5,
      startNode: 'N0',
      mainServer: 'N14',
      nodes: [
        { id: 'N0',  label: 'Entry Node',     type: 'start',      x: 0.08, y: 0.50, locked: false },
        { id: 'N1',  label: 'Client Ops-1',   type: 'client',     x: 0.20, y: 0.24, locked: false },
        { id: 'N2',  label: 'Client Ops-2',   type: 'client',     x: 0.20, y: 0.76, locked: false },
        { id: 'N3',  label: 'Sec Gate A1',    type: 'checkpoint', x: 0.34, y: 0.16, locked: true },
        { id: 'N4',  label: 'Backup Mirror',  type: 'backup',     x: 0.33, y: 0.48, locked: false },
        { id: 'N5',  label: 'Sec Gate B1',    type: 'checkpoint', x: 0.35, y: 0.82, locked: true },
        { id: 'N6',  label: 'DMZ Terminal',   type: 'client',     x: 0.49, y: 0.26, locked: false },
        { id: 'N7',  label: 'Sec Vault C2',   type: 'checkpoint', x: 0.50, y: 0.56, locked: true },
        { id: 'N8',  label: 'Backup Cold',    type: 'backup',     x: 0.52, y: 0.86, locked: false },
        { id: 'N9',  label: 'Sec Relay D3',   type: 'checkpoint', x: 0.65, y: 0.18, locked: true },
        { id: 'N10', label: 'Auth Proxy',     type: 'client',     x: 0.66, y: 0.46, locked: false },
        { id: 'N11', label: 'Data Cluster',   type: 'backup',     x: 0.68, y: 0.76, locked: false },
        { id: 'N12', label: 'Sec Sentinel',   type: 'checkpoint', x: 0.80, y: 0.28, locked: true },
        { id: 'N13', label: 'Core Bridge',    type: 'client',     x: 0.80, y: 0.66, locked: false },
        { id: 'N14', label: 'MAIN SERVER',    type: 'main',       x: 0.91, y: 0.48, locked: true }
      ],
      edges: [
        ['N0', 'N1'], ['N0', 'N2'],
        ['N1', 'N3'], ['N1', 'N4'],
        ['N2', 'N4'], ['N2', 'N5'],
        ['N4', 'N7'],
        ['N3', 'N6'], ['N3', 'N9'],
        ['N5', 'N7'], ['N5', 'N8'],
        ['N6', 'N9'], ['N6', 'N10'],
        ['N7', 'N10'], ['N7', 'N11'],
        ['N8', 'N11'],
        ['N9', 'N12'],
        ['N10', 'N12'], ['N10', 'N13'],
        ['N11', 'N13'],
        ['N12', 'N14'], ['N13', 'N14']
      ]
    },

    3: {
      id: 3,
      name: 'EXPERT',
      subtitle: 'Core Defense Mesh',
      difficulty: 'hard',
      hints: 3,
      maxWrong: 5,
      startNode: 'N0',
      mainServer: 'N21',
      nodes: [
        { id: 'N0',  label: 'Breach Point',   type: 'start',      x: 0.07, y: 0.50, locked: false },
        { id: 'N1',  label: 'Edge Term-1',    type: 'client',     x: 0.17, y: 0.22, locked: false },
        { id: 'N2',  label: 'Edge Term-2',    type: 'client',     x: 0.17, y: 0.52, locked: false },
        { id: 'N3',  label: 'Edge Term-3',    type: 'client',     x: 0.17, y: 0.80, locked: false },
        { id: 'N4',  label: 'Sec Firewall-1', type: 'checkpoint', x: 0.29, y: 0.15, locked: true },
        { id: 'N5',  label: 'Backup Node-A',  type: 'backup',     x: 0.29, y: 0.38, locked: false },
        { id: 'N6',  label: 'Sec Firewall-2', type: 'checkpoint', x: 0.29, y: 0.64, locked: true },
        { id: 'N7',  label: 'Backup Node-B',  type: 'backup',     x: 0.29, y: 0.86, locked: false },
        { id: 'N8',  label: 'Router Alpha',   type: 'client',     x: 0.42, y: 0.22, locked: false },
        { id: 'N9',  label: 'Sec Cipher-3',   type: 'checkpoint', x: 0.43, y: 0.48, locked: true },
        { id: 'N10', label: 'Router Beta',    type: 'client',     x: 0.43, y: 0.76, locked: false },
        { id: 'N11', label: 'Sec Gate-4',     type: 'checkpoint', x: 0.55, y: 0.14, locked: true },
        { id: 'N12', label: 'Mirror Vault',   type: 'backup',     x: 0.56, y: 0.36, locked: false },
        { id: 'N13', label: 'Relay Hub',      type: 'client',     x: 0.56, y: 0.62, locked: false },
        { id: 'N14', label: 'Sec Gate-5',     type: 'checkpoint', x: 0.56, y: 0.86, locked: true },
        { id: 'N15', label: 'Kernel Proxy',   type: 'client',     x: 0.68, y: 0.24, locked: false },
        { id: 'N16', label: 'Sec Warden-6',   type: 'checkpoint', x: 0.69, y: 0.50, locked: true },
        { id: 'N17', label: 'Cold Storage',   type: 'backup',     x: 0.69, y: 0.76, locked: false },
        { id: 'N18', label: 'Citadel North',  type: 'client',     x: 0.80, y: 0.26, locked: false },
        { id: 'N19', label: 'Sec Titan-7',    type: 'checkpoint', x: 0.81, y: 0.52, locked: true },
        { id: 'N20', label: 'Citadel South',  type: 'backup',     x: 0.80, y: 0.76, locked: false },
        { id: 'N21', label: 'MAIN SERVER',    type: 'main',       x: 0.92, y: 0.50, locked: true }
      ],
      edges: [
        ['N0', 'N1'], ['N0', 'N2'], ['N0', 'N3'],
        ['N1', 'N4'], ['N1', 'N5'],
        ['N2', 'N5'], ['N2', 'N6'],
        ['N3', 'N6'], ['N3', 'N7'],
        ['N4', 'N8'], ['N5', 'N9'],
        ['N6', 'N9'], ['N6', 'N10'], ['N7', 'N10'],
        ['N8', 'N11'], ['N8', 'N12'],
        ['N9', 'N12'], ['N9', 'N13'],
        ['N10', 'N14'],
        ['N11', 'N18'], ['N11', 'N15'],
        ['N12', 'N15'], ['N12', 'N16'],
        ['N13', 'N16'], ['N13', 'N17'],
        ['N14', 'N17'],
        ['N15', 'N18'], ['N15', 'N16'],
        ['N16', 'N18'], ['N16', 'N19'], ['N16', 'N20'],
        ['N17', 'N20'],
        ['N18', 'N21'], ['N19', 'N21'], ['N20', 'N21']
      ]
    }
  };

  /**
   * Instantiates a real CyberGraph from a level definition.
   */
  function buildGraphForLevel(levelId) {
    const config = LEVELS[levelId] || LEVELS[1];
    const graph = new global.CyberDSA.CyberGraph();
    for (const node of config.nodes) {
      graph.addNode(node);
    }
    for (const [u, v] of config.edges) {
      graph.addEdge(u, v);
    }
    return graph;
  }

  global.CyberLevels = {
    LEVELS,
    buildGraphForLevel
  };
})(typeof window !== 'undefined' ? window : globalThis);
