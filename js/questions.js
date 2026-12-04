/**
 * ============================================================================
 * CYBER ESCAPE - DSA SECURITY QUESTION BANK (36 UNIQUE QUESTIONS)
 * ============================================================================
 * Covers: Stack, Queue, Linked List, Array, Searching, Sorting,
 *         Graph, BFS, DFS, Time Complexity.
 * Organized into Easy (Level 1), Medium (Level 2), and Hard (Level 3).
 * ============================================================================
 */

(function (global) {
  'use strict';

  const QUESTIONS = [
    // ==================== EASY (12) ====================
    {
      id: 'E1',
      difficulty: 'easy',
      topic: 'Stack',
      question: 'Which principle governs how elements are added and removed in a Stack?',
      options: ['FIFO (First In, First Out)', 'LIFO (Last In, First Out)', 'Random Access', 'Priority Order'],
      answer: 1,
      hint: 'Think of a stack of plates: the last plate placed on top is the first one taken off.',
      explanation: 'A Stack operates on LIFO (Last In, First Out): push adds to the top, and pop removes from the top.'
    },
    {
      id: 'E2',
      difficulty: 'easy',
      topic: 'Queue',
      question: 'Which operation inserts a new element at the rear of a Queue?',
      options: ['Push', 'Pop', 'Enqueue', 'Peek'],
      answer: 2,
      hint: 'Queue insertions and removals are named enqueue and dequeue.',
      explanation: 'Enqueue adds an element to the rear (back) of a FIFO queue, while dequeue removes from the front.'
    },
    {
      id: 'E3',
      difficulty: 'easy',
      topic: 'Array',
      question: 'What is the time complexity to access an element by its index in an Array?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
      answer: 0,
      hint: 'Arrays store elements in contiguous memory locations.',
      explanation: 'Direct index lookup computes base_address + index * element_size in constant O(1) time.'
    },
    {
      id: 'E4',
      difficulty: 'easy',
      topic: 'Linked List',
      question: 'In a singly Linked List, what does each node store besides its data value?',
      options: ['An array index', 'A pointer/reference to the next node', 'A hash table', 'The list length'],
      answer: 1,
      hint: 'Nodes are chained together one after another.',
      explanation: 'Each node in a singly linked list holds data and a reference (next pointer) to the following node.'
    },
    {
      id: 'E5',
      difficulty: 'easy',
      topic: 'Searching',
      question: 'Which requirement must be met before running Binary Search on an array?',
      options: ['All elements must be unique', 'The array must be sorted', 'The array length must be a power of 2', 'Elements must be positive integers'],
      answer: 1,
      hint: 'Binary search decides whether to go left or right by comparing with the middle value.',
      explanation: 'Binary Search requires a sorted array so comparing with the midpoint reliably eliminates half the elements.'
    },
    {
      id: 'E6',
      difficulty: 'easy',
      topic: 'Sorting',
      question: 'Which sorting algorithm repeatedly swaps adjacent elements if they are in the wrong order?',
      options: ['Merge Sort', 'Quick Sort', 'Bubble Sort', 'Heap Sort'],
      answer: 2,
      hint: 'Larger values gradually "bubble" toward the end of the array.',
      explanation: 'Bubble Sort compares adjacent pairs and swaps out-of-order neighbors on each pass.'
    },
    {
      id: 'E7',
      difficulty: 'easy',
      topic: 'Graph',
      question: 'In Graph terminology, what are the connections linking vertices (nodes) together called?',
      options: ['Pointers', 'Edges', 'Branches', 'Stacks'],
      answer: 1,
      hint: 'A graph G = (V, E) consists of Vertices and ___.',
      explanation: 'A Graph consists of vertices (nodes) connected by edges.'
    },
    {
      id: 'E8',
      difficulty: 'easy',
      topic: 'BFS',
      question: 'Which auxiliary data structure does Breadth-First Search (BFS) use to track nodes to visit next?',
      options: ['Stack', 'Queue', 'Binary Heap', 'Hash Set only'],
      answer: 1,
      hint: 'BFS explores nodes in the order they were discovered (FIFO).',
      explanation: 'BFS uses a Queue (FIFO) so closer vertices are always processed before deeper ones.'
    },
    {
      id: 'E9',
      difficulty: 'easy',
      topic: 'DFS',
      question: 'Which data structure does Depth-First Search (DFS) rely on (explicitly or via recursion)?',
      options: ['Queue', 'Stack', 'Circular Buffer', 'Trie'],
      answer: 1,
      hint: 'Recursive function calls automatically use the call ___.',
      explanation: 'DFS uses a Stack (either the recursion call stack or an explicit stack) to dive deep before backtracking.'
    },
    {
      id: 'E10',
      difficulty: 'easy',
      topic: 'Time Complexity',
      question: 'Which Big-O time complexity represents constant running time regardless of input size n?',
      options: ['O(n)', 'O(log n)', 'O(1)', 'O(n log n)'],
      answer: 2,
      hint: 'The number of operations does not grow when n increases.',
      explanation: 'O(1) denotes constant time: execution takes the same steps whether n = 10 or n = 1,000,000.'
    },
    {
      id: 'E11',
      difficulty: 'easy',
      topic: 'Stack',
      question: 'What happens when you call pop() on an empty Stack?',
      options: ['Stack Overflow', 'Stack Underflow', 'Automatic Resize', 'Returns the bottom element'],
      answer: 1,
      hint: 'Opposite of overflowing capacity is running below zero items.',
      explanation: 'Attempting to remove from an empty stack causes a Stack Underflow condition (or returns null/error).'
    },
    {
      id: 'E12',
      difficulty: 'easy',
      topic: 'Searching',
      question: 'What is the worst-case time complexity of Linear Search on an unsorted array of size n?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
      answer: 2,
      hint: 'In the worst case, you must check every element once.',
      explanation: 'Linear Search inspects up to all n elements sequentially, giving O(n) worst-case time.'
    },

    // ==================== MEDIUM (12) ====================
    {
      id: 'M1',
      difficulty: 'medium',
      topic: 'BFS',
      question: 'Why does BFS always find the shortest path in an unweighted graph?',
      options: [
        'It picks the neighbor with the smallest node ID',
        'It explores all vertices at distance d before visiting any at distance d+1',
        'It sorts all edges before starting',
        'It uses backtracking to test every cycle'
      ],
      answer: 1,
      hint: 'Think about the level-by-level wave expansion of a FIFO queue.',
      explanation: 'BFS visits vertices in non-decreasing order of hop distance from the start node, so the first visit to target is optimal.'
    },
    {
      id: 'M2',
      difficulty: 'medium',
      topic: 'Graph',
      question: 'For a sparse graph with V vertices and E edges, how much space does an Adjacency List require?',
      options: ['O(V^2)', 'O(V + E)', 'O(V * E)', 'O(E^2)'],
      answer: 1,
      hint: 'It stores V vertex buckets and lists only existing edges.',
      explanation: 'An Adjacency List stores V vertex entries plus 2E (undirected) or E (directed) neighbor entries, taking O(V + E) space.'
    },
    {
      id: 'M3',
      difficulty: 'medium',
      topic: 'Linked List',
      question: 'What is the time complexity of inserting a new node at the head of a singly Linked List?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
      answer: 0,
      hint: 'You only update the new node next pointer and the head reference.',
      explanation: 'Prepending at the head takes O(1) time because no shifting of existing nodes is needed.'
    },
    {
      id: 'M4',
      difficulty: 'medium',
      topic: 'Sorting',
      question: 'What is the worst-case time complexity of Merge Sort on an array of n elements?',
      options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(log n)'],
      answer: 1,
      hint: 'Divide-and-conquer splits the array log n times and merges in O(n) per level.',
      explanation: 'Merge Sort always divides in half and merges in linear time, guaranteeing O(n log n) even in the worst case.'
    },
    {
      id: 'M5',
      difficulty: 'medium',
      topic: 'Searching',
      question: 'At most how many comparisons does Binary Search need on a sorted array of 1,024 elements?',
      options: ['About 10–11', 'About 512', 'About 32', 'Exactly 1,024'],
      answer: 0,
      hint: 'Calculate log base 2 of 1024.',
      explanation: 'Since 2^10 = 1024, Binary Search halves the search range at most ~10–11 times: O(log2 n).'
    },
    {
      id: 'M6',
      difficulty: 'medium',
      topic: 'Queue',
      question: 'Why is a circular array or head-index pointer preferred over array.shift() for a Queue?',
      options: [
        'shift() reverses element order',
        'shift() takes O(n) time to re-index remaining elements, whereas a head pointer takes O(1)',
        'Circular arrays use O(1) total memory',
        'Head pointers turn a queue into a stack'
      ],
      answer: 1,
      hint: 'Removing index 0 of a standard contiguous array requires shifting every other item left.',
      explanation: 'Using a circular buffer or advancing a head pointer avoids O(n) shifting, achieving O(1) dequeue.'
    },
    {
      id: 'M7',
      difficulty: 'medium',
      topic: 'Stack',
      question: 'Which application is classically implemented using a Stack?',
      options: [
        'CPU round-robin job scheduling',
        'Print spooler queue',
        'Undo/Redo history and balanced parentheses checking',
        'Shortest path in unweighted graphs'
      ],
      answer: 2,
      hint: 'You always undo the most recent action first.',
      explanation: 'Undo operations and matching nested brackets require reversing the most recent state, which fits a LIFO Stack.'
    },
    {
      id: 'M8',
      difficulty: 'medium',
      topic: 'Array',
      question: 'What is the time complexity of inserting an element at index 0 of a standard dynamic array of size n?',
      options: ['O(1)', 'O(log n)', 'O(n)', 'O(n^2)'],
      answer: 2,
      hint: 'All existing n elements must shift one slot to the right.',
      explanation: 'Inserting at the beginning of an array requires shifting all n elements, taking O(n) time.'
    },
    {
      id: 'M9',
      difficulty: 'medium',
      topic: 'DFS',
      question: 'Which graph task is commonly solved by tracking recursion stack states in DFS?',
      options: [
        'Finding unweighted shortest paths',
        'Detecting cycles and topological sorting',
        'Constant-time edge lookup',
        'Sorting an integer array in O(n)'
      ],
      answer: 1,
      hint: 'DFS tracks active ancestors on the recursion path.',
      explanation: 'DFS detects back-edges (cycles) and computes post-order finishing times for topological sorting.'
    },
    {
      id: 'M10',
      difficulty: 'medium',
      topic: 'Time Complexity',
      question: 'If an algorithm contains two nested loops, each running from 1 to n, what is its time complexity?',
      options: ['O(2n)', 'O(n log n)', 'O(n^2)', 'O(2^n)'],
      answer: 2,
      hint: 'For each of the n outer iterations, the inner loop runs n times.',
      explanation: 'n iterations times n inner iterations produces n * n = O(n^2) quadratic time.'
    },
    {
      id: 'M11',
      difficulty: 'medium',
      topic: 'Sorting',
      question: 'Which sorting algorithm is NOT comparison-based and can run in O(n + k) time for small integer keys?',
      options: ['Quick Sort', 'Insertion Sort', 'Counting Sort', 'Selection Sort'],
      answer: 2,
      hint: 'It counts the frequency of each key value into buckets.',
      explanation: 'Counting Sort tallies frequencies directly by key value, bypassing the Omega(n log n) comparison lower bound.'
    },
    {
      id: 'M12',
      difficulty: 'medium',
      topic: 'Graph',
      question: 'In an undirected graph with V vertices and E edges, what is the sum of degrees of all vertices?',
      options: ['V + E', 'E', '2E', 'V * E'],
      answer: 2,
      hint: 'Every edge has two endpoints.',
      explanation: 'By the Handshaking Lemma, each undirected edge contributes 1 to the degree of both endpoints, totaling 2E.'
    },

    // ==================== HARD (12) ====================
    {
      id: 'H1',
      difficulty: 'hard',
      topic: 'BFS',
      question: 'What is the time complexity of BFS on a connected graph represented by an Adjacency List with V vertices and E edges?',
      options: ['O(V^2)', 'O(V + E)', 'O(E log V)', 'O(V * E)'],
      answer: 1,
      hint: 'Each vertex is enqueued once and each adjacency list is scanned once.',
      explanation: 'BFS visits each vertex once O(V) and inspects each edge once (directed) or twice (undirected) O(E), totaling O(V + E).'
    },
    {
      id: 'H2',
      difficulty: 'hard',
      topic: 'BFS',
      question: 'If you run BFS using an Adjacency Matrix instead of an Adjacency List, what does its time complexity become?',
      options: ['O(V + E)', 'O(V^2)', 'O(log V)', 'O(E^2)'],
      answer: 1,
      hint: 'For every dequeued vertex, you must scan an entire row of length V.',
      explanation: 'Scanning all V columns per vertex across V vertices requires O(V^2) time regardless of how sparse E is.'
    },
    {
      id: 'H3',
      difficulty: 'hard',
      topic: 'Sorting',
      question: 'When does Quick Sort degrade to its O(n^2) worst-case time complexity?',
      options: [
        'When the array has all distinct random values',
        'When the pivot consistently splits the array into 0 and n-1 elements (e.g., sorted input with first/last pivot)',
        'When the array size is prime',
        'When Merge Sort is used as fallback'
      ],
      answer: 1,
      hint: 'Unbalanced partitions create recursion depth n instead of log n.',
      explanation: 'Picking an extreme pivot on already-sorted or reverse-sorted data creates n unbalanced recursive levels, costing O(n^2).'
    },
    {
      id: 'H4',
      difficulty: 'hard',
      topic: 'Linked List',
      question: 'How does Floyd’s Cycle Detection (Tortoise and Hare) detect a loop in a Linked List using O(1) space?',
      options: [
        'By reversing every second node',
        'By advancing a slow pointer by 1 step and a fast pointer by 2 steps until they meet',
        'By storing visited node addresses in a Set',
        'By sorting node memory addresses'
      ],
      answer: 1,
      hint: 'If there is a loop, the faster runner eventually laps the slower runner.',
      explanation: 'Moving slow by 1 and fast by 2 guarantees they meet inside any cycle in O(n) time and O(1) auxiliary space.'
    },
    {
      id: 'H5',
      difficulty: 'hard',
      topic: 'Stack',
      question: 'How can a Stack support getMin() in O(1) time alongside push() and pop()?',
      options: [
        'Sort the stack on every push',
        'Maintain an auxiliary stack tracking the minimum value at each depth',
        'Scan the stack only during pop()',
        'Use a binary search tree instead of a stack'
      ],
      answer: 1,
      hint: 'Store the running minimum parallel to each pushed element.',
      explanation: 'A Min-Stack pairs each pushed element with the minimum seen up to that depth in an auxiliary stack for O(1) getMin().'
    },
    {
      id: 'H6',
      difficulty: 'hard',
      topic: 'Queue',
      question: 'What is the amortized time complexity per operation when implementing a Queue using two Stacks?',
      options: ['O(1) amortized', 'O(log n)', 'O(n) amortized', 'O(n^2)'],
      answer: 0,
      hint: 'Each element is moved from the input stack to the output stack at most once.',
      explanation: 'Every element is pushed onto inStack once, transferred once to outStack, and popped once: O(1) amortized per op.'
    },
    {
      id: 'H7',
      difficulty: 'hard',
      topic: 'Graph',
      question: 'Which statement accurately compares an Adjacency Matrix vs. an Adjacency List?',
      options: [
        'Adjacency Matrix checks if edge (u, v) exists in O(1) time, while Adjacency List takes O(deg(u))',
        'Adjacency List uses O(V^2) space',
        'Adjacency Matrix iterates neighbors of u in O(deg(u))',
        'Adjacency List cannot represent undirected graphs'
      ],
      answer: 0,
      hint: 'Think of matrix[u][v] direct indexing vs scanning a vertex neighbor list.',
      explanation: 'An Adjacency Matrix gives O(1) edge-existence queries at the cost of O(V^2) memory; Lists use O(V + E) space.'
    },
    {
      id: 'H8',
      difficulty: 'hard',
      topic: 'Time Complexity',
      question: 'What is the time complexity of the recurrence T(n) = 2T(n/2) + O(n)?',
      options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(log n)'],
      answer: 1,
      hint: 'Apply Master Theorem Case 2 (same as Merge Sort).',
      explanation: 'With a = 2, b = 2, f(n) = Theta(n) matches n^(log_b a) = n^1, giving T(n) = Theta(n log n).'
    },
    {
      id: 'H9',
      difficulty: 'hard',
      topic: 'DFS',
      question: 'Why does standard DFS NOT guarantee finding the shortest path in an unweighted graph?',
      options: [
        'DFS cannot handle undirected edges',
        'DFS explores one branch to full depth first, which may reach the target via a longer detour',
        'DFS visits nodes multiple times in a cycle',
        'DFS requires weighted edges'
      ],
      answer: 1,
      hint: 'DFS commits deeply down the first chosen neighbor before checking closer alternatives.',
      explanation: 'DFS may discover the target through a deep winding path before ever exploring shorter 1- or 2-hop branches.'
    },
    {
      id: 'H10',
      difficulty: 'hard',
      topic: 'Array',
      question: 'Which algorithm finds the maximum-sum contiguous subarray in O(n) time and O(1) space?',
      options: ['Dijkstra’s Algorithm', 'Kadane’s Algorithm', 'Binary Search', 'Floyd-Warshall'],
      answer: 1,
      hint: 'At each index, decide whether to extend the current subarray or start fresh.',
      explanation: 'Kadane’s Algorithm maintains currentMax = max(arr[i], currentMax + arr[i]) in a single O(n) pass.'
    },
    {
      id: 'H11',
      difficulty: 'hard',
      topic: 'Searching',
      question: 'When searching in a rotated sorted array with distinct elements (e.g., [6,7,1,2,3,4,5]), what is the optimal search time?',
      options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'],
      answer: 1,
      hint: 'At least one half around mid is always cleanly sorted.',
      explanation: 'Modified Binary Search checks which half is sorted and narrows the range in O(log n) time.'
    },
    {
      id: 'H12',
      difficulty: 'hard',
      topic: 'Time Complexity',
      question: 'What is the worst-case time complexity to insert n elements into a dynamic array that doubles its capacity on overflow?',
      options: ['O(n^2) total', 'O(n) total (O(1) amortized per insertion)', 'O(n log n) total', 'O(2^n) total'],
      answer: 1,
      hint: 'Geometric doubling copies 1 + 2 + 4 + ... + n/2 < n elements total.',
      explanation: 'Doubling capacity ensures resize copies sum to less than 2n across n pushes, yielding O(n) total / O(1) amortized.'
    }
  ];

  /**
   * Manages randomized non-repeating question selection by difficulty.
   */
  class QuestionBank {
    constructor() {
      this.pools = { easy: [], medium: [], hard: [] };
      this.reset();
    }

    reset() {
      this.pools.easy = this._shuffle(QUESTIONS.filter((q) => q.difficulty === 'easy'));
      this.pools.medium = this._shuffle(QUESTIONS.filter((q) => q.difficulty === 'medium'));
      this.pools.hard = this._shuffle(QUESTIONS.filter((q) => q.difficulty === 'hard'));
    }

    _shuffle(arr) {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }

    getNextQuestion(difficulty) {
      const key = this.pools[difficulty] ? difficulty : 'easy';
      if (this.pools[key].length === 0) {
        this.pools[key] = this._shuffle(QUESTIONS.filter((q) => q.difficulty === key));
      }
      return this.pools[key].pop();
    }
  }

  global.CyberQuestions = {
    QUESTIONS,
    QuestionBank
  };
})(typeof window !== 'undefined' ? window : globalThis);

