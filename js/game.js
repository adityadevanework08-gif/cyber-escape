/**
 * ============================================================================
 * CYBER ESCAPE - MAIN GAME CONTROLLER & STATE MANAGEMENT
 * ============================================================================
 * Connects CyberDSA (Graph, Stack, Queue, BFS), CyberLevels, CyberQuestions,
 * CyberAudio, and CyberRenderers into a complete interactive browser game.
 * ============================================================================
 */

(function () {
  'use strict';

  const { NavigationStack, CyberQueue, runBFS, findCandidatePaths } = window.CyberDSA;
  const { LEVELS, buildGraphForLevel } = window.CyberLevels;
  const { QuestionBank } = window.CyberQuestions;
  const { BgNetworkRenderer, NetworkMapRenderer } = window.CyberRenderers;
  const AudioEngine = window.CyberAudio;

  const STORAGE_KEYS = {
    HIGH_SCORE: 'cyberEscape_highScore',
    UNLOCKED_LEVEL: 'cyberEscape_unlockedLevel'
  };

  // ==================== APPLICATION STATE ====================
  const state = {
    selectedHomeLevel: 1,
    unlockedLevel: parseInt(localStorage.getItem(STORAGE_KEYS.UNLOCKED_LEVEL) || '1', 10),
    highScore: parseInt(localStorage.getItem(STORAGE_KEYS.HIGH_SCORE) || '0', 10),

    currentLevelId: 1,
    levelConfig: null,
    graph: null,
    navStack: new NavigationStack(),
    questionBank: new QuestionBank(),

    currentNodeId: null,
    visitedUnique: new Set(),
    score: 0,
    hintsLeft: 3,
    correctAnswers: 0,
    wrongAnswers: 0,
    checkpointsCompleted: 0,
    elapsedSeconds: 0,
    paused: false,
    gameActive: false,

    shortestPathChallengeDone: false,
    pendingTargetNodeId: null,
    activeQuestion: null,
    hintUsedOnCurrentQuestion: false,

    timerInterval: null,
    bfsAnimInterval: null
  };

  // ==================== DOM CACHE ====================
  const dom = {
    screens: {
      home: document.getElementById('home-screen'),
      game: document.getElementById('game-screen'),
      victory: document.getElementById('victory-screen'),
      gameover: document.getElementById('gameover-screen')
    },
    bgCanvas: document.getElementById('bg-canvas'),
    netCanvas: document.getElementById('network-canvas'),

    // Home
    levelCards: document.querySelectorAll('.level-card'),
    homeHighScore: document.getElementById('home-high-score'),
    homeSoundIcon: document.getElementById('home-sound-icon'),
    homeSoundLabel: document.getElementById('home-sound-label'),
    hudSoundIcon: document.getElementById('hud-sound-icon'),

    // HUD
    hudLevelBadge: document.getElementById('hud-level-badge'),
    statusTicker: document.getElementById('status-ticker'),
    hudTraceFill: document.getElementById('hud-trace-fill'),
    hudTraceText: document.getElementById('hud-trace-text'),
    hudScore: document.getElementById('hud-score'),
    hudTimer: document.getElementById('hud-timer'),
    hudHints: document.getElementById('hud-hints'),
    hudHighScore: document.getElementById('hud-highscore'),
    hudNodeType: document.getElementById('hud-node-type'),
    hudCurrentNode: document.getElementById('hud-current-node'),
    hudNeighborCount: document.getElementById('hud-neighbor-count'),
    hudConnectedChips: document.getElementById('hud-connected-chips'),

    // Stack Panel
    stackOpBadge: document.getElementById('stack-op-badge'),
    stackSize: document.getElementById('stack-size'),
    stackTopLabel: document.getElementById('stack-top-label'),
    stackVisual: document.getElementById('stack-visual'),

    // Map Overlays
    bfsBanner: document.getElementById('bfs-banner'),
    bfsRouteText: document.getElementById('bfs-route-text'),
    bfsMetricsText: document.getElementById('bfs-metrics-text'),
    nodeTooltip: document.getElementById('node-tooltip'),
    activationOverlay: document.getElementById('activation-overlay'),

    // Buttons
    btnBack: document.getElementById('btn-back'),
    btnBfs: document.getElementById('btn-bfs'),

    // Quiz Modal
    quizModal: document.getElementById('quiz-modal'),
    quizNodeTag: document.getElementById('quiz-node-tag'),
    quizTopicTag: document.getElementById('quiz-topic-tag'),
    quizDiffTag: document.getElementById('quiz-diff-tag'),
    quizQuestionText: document.getElementById('quiz-question-text'),
    quizOptions: document.getElementById('quiz-options'),
    quizHintBox: document.getElementById('quiz-hint-box'),
    quizHintText: document.getElementById('quiz-hint-text'),
    quizHintsRemaining: document.getElementById('quiz-hints-remaining'),
    quizFeedbackBox: document.getElementById('quiz-feedback-box'),
    quizFeedbackStatus: document.getElementById('quiz-feedback-status'),
    quizExplanationText: document.getElementById('quiz-explanation-text'),
    btnQuizHint: document.getElementById('btn-quiz-hint'),
    btnQuizRetry: document.getElementById('btn-quiz-retry'),
    btnQuizContinue: document.getElementById('btn-quiz-continue'),
    btnQuizAbort: document.getElementById('btn-quiz-abort'),

    // Shortest Path Challenge Modal
    challengeModal: document.getElementById('challenge-modal'),
    challengeStartLabel: document.getElementById('challenge-start-label'),
    challengeRoutes: document.getElementById('challenge-routes'),
    challengeResultBox: document.getElementById('challenge-result-box'),
    challengeResultStatus: document.getElementById('challenge-result-status'),
    challengeResultDetails: document.getElementById('challenge-result-details'),
    btnChallengeProceed: document.getElementById('btn-challenge-proceed'),

    // Other Modals
    howtoModal: document.getElementById('howto-modal'),
    dsaModal: document.getElementById('dsa-modal'),
    pauseModal: document.getElementById('pause-modal'),

    // Victory & Game Over
    vicSubtitle: document.getElementById('victory-subtitle'),
    vicScore: document.getElementById('vic-score'),
    vicTime: document.getElementById('vic-time'),
    vicNodes: document.getElementById('vic-nodes'),
    vicAnswers: document.getElementById('vic-answers'),
    vicPath: document.getElementById('vic-path'),
    btnNextLevel: document.getElementById('btn-next-level'),

    goScore: document.getElementById('go-score'),
    goTime: document.getElementById('go-time'),
    goCheckpoints: document.getElementById('go-checkpoints'),
    goWrong: document.getElementById('go-wrong')
  };

  // ==================== RENDERERS & ANIMATION LOOP ====================
  const bgRenderer = new BgNetworkRenderer(dom.bgCanvas);
  const mapRenderer = new NetworkMapRenderer(dom.netCanvas);

  let lastFrame = performance.now();
  function animationLoop(now) {
    const dt = now - lastFrame;
    lastFrame = now;
    bgRenderer.updateAndDraw();
    if (state.gameActive) {
      mapRenderer.draw(dt);
    }
    requestAnimationFrame(animationLoop);
  }
  requestAnimationFrame(animationLoop);

  window.addEventListener('resize', () => {
    bgRenderer.resize();
    mapRenderer.resize();
  });

  // ==================== UTILITY HELPERS ====================
  function formatTime(totalSeconds) {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function showScreen(screenKey) {
    Object.values(dom.screens).forEach((el) => el.classList.remove('active'));
    dom.screens[screenKey].classList.add('active');
    if (screenKey === 'game') {
      requestAnimationFrame(() => mapRenderer.resize());
    }
  }

  function setStatus(msg) {
    dom.statusTicker.textContent = msg;
  }

  function updateSoundButtons() {
    const on = AudioEngine.enabled;
    dom.homeSoundIcon.innerHTML = on ? '&#128266;' : '&#128263;';
    dom.homeSoundLabel.textContent = on ? 'SOUND: ON' : 'SOUND: OFF';
    dom.hudSoundIcon.innerHTML = on ? '&#128266;' : '&#128263;';
  }

  function refreshHomeUI() {
    dom.homeHighScore.textContent = state.highScore;
    dom.levelCards.forEach((card) => {
      const lvl = parseInt(card.dataset.level, 10);
      const badge = document.getElementById(`lvl-status-${lvl}`);
      const unlocked = lvl <= state.unlockedLevel;
      card.classList.toggle('locked', !unlocked);
      badge.classList.toggle('unlocked', unlocked);
      badge.classList.toggle('locked', !unlocked);
      badge.textContent = unlocked ? 'UNLOCKED' : 'LOCKED';

      if (lvl === state.selectedHomeLevel && unlocked) {
        card.classList.add('selected');
      } else {
        card.classList.remove('selected');
      }
    });
    updateSoundButtons();
  }

  function saveHighScoreIfBeaten() {
    if (state.score > state.highScore) {
      state.highScore = state.score;
      localStorage.setItem(STORAGE_KEYS.HIGH_SCORE, String(state.highScore));
    }
  }

  // ==================== LEVEL START & TIMER ====================
  function startLevel(levelId) {
    stopTimers();
    clearBfsOverlay();

    state.currentLevelId = levelId;
    state.levelConfig = LEVELS[levelId] || LEVELS[1];
    state.graph = buildGraphForLevel(levelId);
    state.navStack = new NavigationStack();
    state.questionBank.reset();

    state.currentNodeId = state.levelConfig.startNode;
    state.graph.markVisited(state.currentNodeId);
    state.navStack.push(state.currentNodeId);

    state.visitedUnique = new Set([state.currentNodeId]);
    state.score = 0;
    state.hintsLeft = state.levelConfig.hints;
    state.correctAnswers = 0;
    state.wrongAnswers = 0;
    state.checkpointsCompleted = 0;
    state.elapsedSeconds = 0;
    state.paused = false;
    state.gameActive = true;
    state.shortestPathChallengeDone = false;

    dom.activationOverlay.classList.add('hidden');
    closeAllModals();

    mapRenderer.setGraph(state.graph, state.currentNodeId);
    showScreen('game');
    updateHUD();
    renderNavigationStack('PUSH', true);
    setStatus(`Level ${levelId} initialized. Infiltrate nodes to reach ${state.levelConfig.mainServer}.`);

    AudioEngine.startMusic();
    state.timerInterval = setInterval(() => {
      if (!state.paused && state.gameActive) {
        state.elapsedSeconds += 1;
        dom.hudTimer.textContent = formatTime(state.elapsedSeconds);
      }
    }, 1000);
  }

  function stopTimers() {
    if (state.timerInterval) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
    }
    if (state.bfsAnimInterval) {
      clearInterval(state.bfsAnimInterval);
      state.bfsAnimInterval = null;
    }
  }

  function closeAllModals() {
    dom.quizModal.classList.add('hidden');
    dom.challengeModal.classList.add('hidden');
    dom.howtoModal.classList.add('hidden');
    dom.dsaModal.classList.add('hidden');
    dom.pauseModal.classList.add('hidden');
  }

  // ==================== HUD & STACK RENDERING ====================
  function updateHUD() {
    const cfg = state.levelConfig;
    const curNode = state.graph.getNode(state.currentNodeId);
    const neighbors = state.graph.getNeighbors(state.currentNodeId);

    dom.hudLevelBadge.textContent = `LEVEL ${cfg.id} — ${cfg.name}`;
    dom.hudScore.textContent = state.score;
    dom.hudTimer.textContent = formatTime(state.elapsedSeconds);
    dom.hudHints.textContent = state.hintsLeft;
    dom.hudHighScore.textContent = Math.max(state.highScore, state.score);

    const tracePct = Math.min(100, (state.wrongAnswers / cfg.maxWrong) * 100);
    dom.hudTraceFill.style.width = `${tracePct}%`;
    dom.hudTraceText.textContent = `${state.wrongAnswers}/${cfg.maxWrong}`;

    if (curNode) {
      dom.hudNodeType.textContent = curNode.type.toUpperCase();
      dom.hudCurrentNode.textContent = `${curNode.id}: ${curNode.label}`;
    }

    dom.hudNeighborCount.textContent = neighbors.length;
    dom.hudConnectedChips.innerHTML = '';
    for (const nId of neighbors) {
      const nNode = state.graph.getNode(nId);
      const chip = document.createElement('button');
      chip.className = 'node-chip';
      if (nNode.locked) chip.classList.add('locked');
      if (nNode.type === 'main') chip.classList.add('main');
      chip.textContent = `${nNode.id}${nNode.locked ? ' [L]' : ''}`;
      chip.title = `${nNode.label} (${nNode.locked ? 'Locked' : 'Unlocked'})`;
      chip.addEventListener('click', () => handleNodeClick(nId));
      dom.hudConnectedChips.appendChild(chip);
    }

    dom.btnBack.disabled = state.navStack.size() <= 1;
  }

  function renderNavigationStack(opType = 'READY', animateTop = false) {
    const itemsTopDown = state.navStack.toTopDownArray();
    dom.stackSize.textContent = state.navStack.size();
    dom.stackTopLabel.textContent = state.navStack.peek() || 'EMPTY';

    dom.stackOpBadge.textContent = opType;
    dom.stackOpBadge.classList.toggle('pop', opType === 'POP');

    dom.stackVisual.innerHTML = '';
    itemsTopDown.forEach((nodeId, idx) => {
      const node = state.graph.getNode(nodeId);
      const el = document.createElement('div');
      el.className = 'stack-item';
      if (idx === 0) {
        el.classList.add('top');
        if (animateTop) el.classList.add('push-anim');
      }
      el.innerHTML = `
        <span><strong>${nodeId}</strong> &bull; ${node ? node.label : ''}</span>
        ${idx === 0 ? '<span class="stack-top-pill">TOP</span>' : `<span style="color:var(--text-muted)">#${itemsTopDown.length - idx}</span>`}
      `;
      dom.stackVisual.appendChild(el);
    });
  }

  // ==================== GRAPH NAVIGATION & BREACH LOGIC ====================
  function handleNodeClick(targetId) {
    if (!state.gameActive || state.paused) return;
    if (targetId === state.currentNodeId) {
      setStatus(`Already positioned at ${targetId}. Select a connected neighbor.`);
      return;
    }

    // Real Graph adjacency check
    if (!state.graph.areConnected(state.currentNodeId, targetId)) {
      AudioEngine.playError();
      setStatus(`ACCESS DENIED: ${targetId} is not directly connected to ${state.currentNodeId}!`);
      return;
    }

    const targetNode = state.graph.getNode(targetId);

    // Approaching Main Server -> trigger Shortest Path Challenge if not yet completed
    if (targetId === state.levelConfig.mainServer && !state.shortestPathChallengeDone) {
      openShortestPathChallenge(targetId);
      return;
    }

    // Locked Security Checkpoint or Main Server -> trigger DSA Quiz Breach
    if (targetNode.locked) {
      openSecurityQuiz(targetNode);
      return;
    }

    // Unlocked neighbor -> travel & PUSH onto NavigationStack
    travelToNode(targetId);
  }

  function travelToNode(targetId) {
    const prevId = state.currentNodeId;
    state.currentNodeId = targetId;
    state.graph.markVisited(targetId);
    state.visitedUnique.add(targetId);

    // Real LIFO Stack PUSH
    state.navStack.push(targetId);
    mapRenderer.animatePlayerMove(prevId, targetId);
    AudioEngine.playStackPush();

    renderNavigationStack('PUSH', true);
    updateHUD();

    const dest = state.graph.getNode(targetId);
    setStatus(`PUSH(${targetId}) onto Stack -> Moved to ${dest.label}.`);

    if (targetId === state.levelConfig.mainServer) {
      triggerVictorySequence();
    }
  }

  function handleBackPop() {
    if (!state.gameActive || state.paused) return;
    if (state.navStack.size() <= 1) {
      setStatus('Navigation Stack has only the Entry Node. Cannot POP further.');
      return;
    }

    const poppedId = state.navStack.pop();
    const backTarget = state.navStack.peek();
    const prevId = state.currentNodeId;

    state.currentNodeId = backTarget;
    mapRenderer.animatePlayerMove(prevId, backTarget);
    AudioEngine.playStackPop();

    renderNavigationStack('POP', true);
    updateHUD();
    setStatus(`POP(${poppedId}) from Stack -> Backtracked to ${backTarget}.`);
  }

  // ==================== SECURITY CHECKPOINT QUIZ ====================
  function openSecurityQuiz(targetNode) {
    state.pendingTargetNodeId = targetNode.id;
    state.hintUsedOnCurrentQuestion = false;
    loadNextQuizQuestion(targetNode);
    dom.quizModal.classList.remove('hidden');
    AudioEngine.playClick();
  }

  function loadNextQuizQuestion(targetNode) {
    const diff = state.levelConfig.difficulty;
    const q = state.questionBank.getNextQuestion(diff);
    state.activeQuestion = q;
    state.hintUsedOnCurrentQuestion = false;

    dom.quizNodeTag.textContent = `TARGET: ${targetNode.id} (${targetNode.label})`;
    dom.quizTopicTag.textContent = `TOPIC: ${q.topic.toUpperCase()}`;
    dom.quizDiffTag.textContent = q.difficulty.toUpperCase();
    dom.quizQuestionText.textContent = q.question;

    dom.quizHintBox.classList.add('hidden');
    dom.quizHintText.textContent = q.hint;
    dom.quizHintsRemaining.textContent = state.hintsLeft;
    dom.btnQuizHint.disabled = state.hintsLeft <= 0;

    dom.quizFeedbackBox.classList.add('hidden');
    dom.quizFeedbackBox.classList.remove('success', 'error');
    dom.btnQuizRetry.classList.add('hidden');
    dom.btnQuizContinue.classList.add('hidden');
    dom.btnQuizAbort.classList.remove('hidden');

    dom.quizOptions.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    q.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option-btn';
      btn.innerHTML = `<span class="opt-key">${letters[idx]}.</span><span>${optText}</span>`;
      btn.addEventListener('click', () => handleQuizAnswer(idx, btn));
      dom.quizOptions.appendChild(btn);
    });
  }

  function handleQuizAnswer(selectedIdx, clickedBtn) {
    const q = state.activeQuestion;
    const optionBtns = dom.quizOptions.querySelectorAll('.quiz-option-btn');
    optionBtns.forEach((b) => (b.disabled = true));
    dom.btnQuizHint.disabled = true;

    const isCorrect = selectedIdx === q.answer;
    dom.quizFeedbackBox.classList.remove('hidden', 'success', 'error');
    dom.quizExplanationText.textContent = q.explanation;

    if (isCorrect) {
      clickedBtn.classList.add('correct');
      dom.quizFeedbackBox.classList.add('success');

      const isMain = state.pendingTargetNodeId === state.levelConfig.mainServer;
      const pts = isMain ? 200 : 100;
      state.score += pts;
      state.correctAnswers += 1;
      state.checkpointsCompleted += 1;

      state.graph.unlockNode(state.pendingTargetNodeId);
      mapRenderer.triggerUnlockBurst(state.pendingTargetNodeId);
      AudioEngine.playUnlock();

      dom.quizFeedbackStatus.textContent = `BREACH SUCCESSFUL (+${pts} PTS) — NODE UNLOCKED`;
      dom.btnQuizContinue.classList.remove('hidden');
      dom.btnQuizAbort.classList.add('hidden');
      saveHighScoreIfBeaten();
      updateHUD();
    } else {
      clickedBtn.classList.add('wrong');
      optionBtns[q.answer].classList.add('correct');
      dom.quizFeedbackBox.classList.add('error');

      state.wrongAnswers += 1;
      AudioEngine.playError();
      updateHUD();

      if (state.wrongAnswers >= state.levelConfig.maxWrong) {
        dom.quizFeedbackStatus.textContent = 'BREACH FAILED — FIREWALL TRACE AT 100%!';
        setTimeout(() => {
          dom.quizModal.classList.add('hidden');
          triggerGameOver();
        }, 1200);
        return;
      }

      dom.quizFeedbackStatus.textContent = `ACCESS DENIED — TRACE INCREASED (${state.wrongAnswers}/${state.levelConfig.maxWrong})`;
      dom.btnQuizRetry.classList.remove('hidden');
    }
  }

  // ==================== SHORTEST PATH CHALLENGE ====================
  function openShortestPathChallenge(targetMainId) {
    state.pendingTargetNodeId = targetMainId;
    const startId = state.levelConfig.startNode;

    // Use actual BFS + candidate route finder
    const bfsResult = runBFS(state.graph, startId, targetMainId);
    let candidateRoutes = findCandidatePaths(state.graph, startId, targetMainId, 3);

    // Shuffle routes so the shortest path isn't predictably first
    for (let i = candidateRoutes.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidateRoutes[i], candidateRoutes[j]] = [candidateRoutes[j], candidateRoutes[i]];
    }

    dom.challengeStartLabel.textContent = `${startId} (${state.graph.getNode(startId).label})`;
    dom.challengeResultBox.classList.add('hidden');
    dom.challengeResultBox.classList.remove('success', 'error');
    dom.btnChallengeProceed.classList.add('hidden');
    dom.challengeRoutes.innerHTML = '';

    candidateRoutes.forEach((route, idx) => {
      const card = document.createElement('button');
      card.className = 'route-card';
      card.innerHTML = `
        <div class="route-title">ROUTE ${String.fromCharCode(65 + idx)}</div>
        <div class="route-chain">${route.join(' &rarr; ')}</div>
      `;
      card.addEventListener('click', () => verifyShortestPathChoice(route, card, bfsResult));
      dom.challengeRoutes.appendChild(card);
    });

    dom.challengeModal.classList.remove('hidden');
    AudioEngine.playClick();
  }

  function verifyShortestPathChoice(chosenRoute, clickedCard, bfsResult) {
    const cards = dom.challengeRoutes.querySelectorAll('.route-card');
    cards.forEach((c) => (c.disabled = true));

    const chosenEdges = chosenRoute.length - 1;
    const optimalEdges = bfsResult.distance;
    const isOptimal = chosenEdges === optimalEdges;

    // Trigger live BFS traversal animation on the map
    animateBfsTraversal(bfsResult, true);

    dom.challengeResultBox.classList.remove('hidden', 'success', 'error');
    if (isOptimal) {
      clickedCard.classList.add('correct');
      dom.challengeResultBox.classList.add('success');
      state.score += 150;
      saveHighScoreIfBeaten();
      updateHUD();
      AudioEngine.playUnlock();
      dom.challengeResultStatus.textContent = 'OPTIMAL ROUTE VERIFIED (+150 BONUS PTS)';
    } else {
      clickedCard.classList.add('wrong');
      dom.challengeResultBox.classList.add('error');
      AudioEngine.playError();
      dom.challengeResultStatus.textContent = `SUBOPTIMAL ROUTE (${chosenEdges} edges vs ${optimalEdges} optimal)`;
    }

    dom.challengeResultDetails.textContent =
      `BFS Shortest Route: ${bfsResult.shortestPath.join(' -> ')} (${optimalEdges} edges, ${bfsResult.visitedOrder.length} nodes explored via Queue).`;

    state.shortestPathChallengeDone = true;
    dom.btnChallengeProceed.classList.remove('hidden');
  }

  // ==================== BFS VISUALIZER ====================
  function clearBfsOverlay() {
    if (state.bfsAnimInterval) {
      clearInterval(state.bfsAnimInterval);
      state.bfsAnimInterval = null;
    }
    mapRenderer.clearBfsOverlay();
    dom.bfsBanner.classList.add('hidden');
  }

  function handleFindShortestPath() {
    if (!state.gameActive || state.paused) return;
    const targetId = state.levelConfig.mainServer;
    const fromId = state.currentNodeId === targetId ? state.levelConfig.startNode : state.currentNodeId;
    const result = runBFS(state.graph, fromId, targetId);

    if (!result.found) {
      setStatus('No route found to Main Server.');
      return;
    }
    animateBfsTraversal(result, false);
  }

  function animateBfsTraversal(bfsResult, silentStatus) {
    clearBfsOverlay();
    let idx = 0;
    const visitedSoFar = [];

    dom.bfsBanner.classList.remove('hidden');
    dom.bfsRouteText.textContent = 'Running BFS Queue traversal...';
    dom.bfsMetricsText.textContent = `Exploring nodes level-by-level...`;

    state.bfsAnimInterval = setInterval(() => {
      if (idx < bfsResult.visitedOrder.length) {
        visitedSoFar.push(bfsResult.visitedOrder[idx]);
        mapRenderer.setBfsOverlay(visitedSoFar, []);
        AudioEngine.playBfsPulse();
        idx += 1;
      } else {
        clearInterval(state.bfsAnimInterval);
        state.bfsAnimInterval = null;
        mapRenderer.setBfsOverlay(bfsResult.visitedOrder, bfsResult.shortestPath);
        dom.bfsRouteText.textContent = `Route: ${bfsResult.shortestPath.join(' -> ')}`;
        dom.bfsMetricsText.textContent =
          `Connections (Edges): ${bfsResult.distance} | Nodes Visited by BFS: ${bfsResult.visitedOrder.length}`;
        if (!silentStatus) {
          setStatus(`BFS complete: ${bfsResult.distance} connections to Main Server.`);
        }
      }
    }, 110);
  }

  // ==================== VICTORY & GAME OVER ====================
  function triggerVictorySequence() {
    state.gameActive = false;
    stopTimers();
    AudioEngine.playVictory();
    dom.activationOverlay.classList.remove('hidden');

    // Unlock next level & persist high score
    saveHighScoreIfBeaten();
    if (state.currentLevelId >= state.unlockedLevel && state.currentLevelId < 3) {
      state.unlockedLevel = state.currentLevelId + 1;
      localStorage.setItem(STORAGE_KEYS.UNLOCKED_LEVEL, String(state.unlockedLevel));
    }

    setTimeout(() => {
      dom.activationOverlay.classList.add('hidden');
      const finalPath = state.navStack.toArray();
      dom.vicSubtitle.textContent = `Level ${state.currentLevelId} (${state.levelConfig.name}) Main Server infiltrated!`;
      dom.vicScore.textContent = state.score;
      dom.vicTime.textContent = formatTime(state.elapsedSeconds);
      dom.vicNodes.textContent = state.visitedUnique.size;
      dom.vicAnswers.textContent = `${state.correctAnswers} / ${state.wrongAnswers}`;

      dom.vicPath.innerHTML = '';
      finalPath.forEach((id, idx) => {
        const pill = document.createElement('span');
        pill.className = 'path-pill';
        pill.textContent = id;
        dom.vicPath.appendChild(pill);
        if (idx < finalPath.length - 1) {
          const arrow = document.createElement('span');
          arrow.textContent = '→';
          dom.vicPath.appendChild(arrow);
        }
      });

      dom.btnNextLevel.classList.toggle('hidden', state.currentLevelId >= 3);
      showScreen('victory');
    }, 1550);
  }

  function triggerGameOver() {
    state.gameActive = false;
    stopTimers();
    AudioEngine.playGameOver();

    dom.goScore.textContent = state.score;
    dom.goTime.textContent = formatTime(state.elapsedSeconds);
    dom.goCheckpoints.textContent = state.checkpointsCompleted;
    dom.goWrong.textContent = state.wrongAnswers;
    showScreen('gameover');
  }

  // ==================== DSA LEARNING MODE LABS ====================
  const labStack = new NavigationStack();
  const labQueue = new CyberQueue();
  let labBfsTrace = null;
  let labBfsCursor = 0;

  function initDsaLab() {
    renderAdjListLab(parseInt(document.getElementById('adj-level-select').value, 10));
    resetStackLab();
    resetQueueLab();
    resetBfsLab();
  }

  function renderAdjListLab(levelId) {
    const g = buildGraphForLevel(levelId);
    document.getElementById('adj-level-label').textContent = `Level ${levelId}`;
    document.getElementById('live-adj-output').textContent = g.formatAdjacencyList();
  }

  function resetStackLab() {
    labStack.clear();
    labStack.push('N0');
    renderStackLab();
  }

  function renderStackLab() {
    const box = document.getElementById('lab-stack-visual');
    const items = labStack.toTopDownArray();
    box.innerHTML = '';
    items.forEach((val, idx) => {
      const div = document.createElement('div');
      div.className = `stack-item ${idx === 0 ? 'top' : ''}`;
      div.innerHTML = `<span>${val}</span>${idx === 0 ? '<span class="stack-top-pill">TOP</span>' : ''}`;
      box.appendChild(div);
    });
    document.getElementById('lab-stack-log').textContent = labStack.operationLog.slice(-6).join('\n');
  }

  function resetQueueLab() {
    labQueue.clear();
    labQueue.enqueue('N0');
    renderQueueLab();
  }

  function renderQueueLab() {
    const box = document.getElementById('lab-queue-visual');
    const items = labQueue.toArray();
    box.innerHTML = '';
    if (items.length === 0) {
      box.innerHTML = '<span style="color:var(--text-muted)">Queue is empty</span>';
    } else {
      items.forEach((val, idx) => {
        const chip = document.createElement('div');
        chip.className = `queue-chip ${idx === 0 ? 'front' : ''}`;
        chip.textContent = idx === 0 ? `FRONT: ${val}` : val;
        box.appendChild(chip);
      });
    }
    document.getElementById('lab-queue-log').textContent = labQueue.operationLog.slice(-6).join('\n');
  }

  function resetBfsLab() {
    const g = buildGraphForLevel(1);
    labBfsTrace = runBFS(g, 'N0', 'N9');
    labBfsCursor = 0;
    document.getElementById('lab-bfs-trace').textContent = 'Ready. Click STEP BFS or RUN FULL BFS.';
    document.getElementById('lab-bfs-summary').textContent = 'Click STEP BFS to trace real Queue operations on Level 1.';
  }

  function stepBfsLab() {
    if (!labBfsTrace) resetBfsLab();
    if (labBfsCursor >= labBfsTrace.steps.length) return;
    labBfsCursor += 1;
    renderBfsLab();
  }

  function runFullBfsLab() {
    if (!labBfsTrace) resetBfsLab();
    labBfsCursor = labBfsTrace.steps.length;
    renderBfsLab();
  }

  function renderBfsLab() {
    const slice = labBfsTrace.steps.slice(0, labBfsCursor);
    const lines = slice.map((s, i) => `[${i + 1}] ${s.message} | Queue=[${s.queueSnapshot.join(', ')}]`);
    document.getElementById('lab-bfs-trace').textContent = lines.join('\n');
    if (labBfsCursor >= labBfsTrace.steps.length) {
      document.getElementById('lab-bfs-summary').textContent =
        `Shortest Path: ${labBfsTrace.shortestPath.join(' -> ')} (${labBfsTrace.distance} edges)`;
    } else {
      const last = slice[slice.length - 1];
      document.getElementById('lab-bfs-summary').textContent =
        `Step ${labBfsCursor}/${labBfsTrace.steps.length}: ${last.action} (${last.nodeId})`;
    }
  }

  // ==================== EVENT LISTENERS ====================
  // Home level cards
  dom.levelCards.forEach((card) => {
    card.addEventListener('click', () => {
      const lvl = parseInt(card.dataset.level, 10);
      if (lvl > state.unlockedLevel) {
        AudioEngine.playError();
        return;
      }
      AudioEngine.playClick();
      state.selectedHomeLevel = lvl;
      refreshHomeUI();
    });
  });

  document.getElementById('btn-start-game').addEventListener('click', () => {
    AudioEngine.playClick();
    startLevel(state.selectedHomeLevel);
  });

  document.getElementById('btn-how-to-play').addEventListener('click', () => {
    AudioEngine.playClick();
    dom.howtoModal.classList.remove('hidden');
  });

  document.getElementById('btn-dsa-concepts').addEventListener('click', () => {
    AudioEngine.playClick();
    initDsaLab();
    dom.dsaModal.classList.remove('hidden');
  });

  document.querySelectorAll('.sound-toggle-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      AudioEngine.toggle();
      updateSoundButtons();
      if (AudioEngine.enabled) AudioEngine.playClick();
    });
  });

  // Canvas interaction (Click & Hover Tooltip)
  dom.netCanvas.addEventListener('click', (e) => {
    const rect = dom.netCanvas.getBoundingClientRect();
    const node = mapRenderer.getNodeAt(e.clientX - rect.left, e.clientY - rect.top);
    if (node) {
      handleNodeClick(node.id);
    }
  });

  dom.netCanvas.addEventListener('mousemove', (e) => {
    const rect = dom.netCanvas.getBoundingClientRect();
    const ox = e.clientX - rect.left;
    const oy = e.clientY - rect.top;
    const node = mapRenderer.getNodeAt(ox, oy);
    mapRenderer.hoveredNodeId = node ? node.id : null;
    dom.netCanvas.style.cursor = node ? 'pointer' : 'default';

    if (node) {
      const connected = state.graph.areConnected(state.currentNodeId, node.id);
      dom.nodeTooltip.innerHTML = `
        <strong>${node.id}: ${node.label}</strong><br/>
        Type: ${node.type.toUpperCase()} | ${node.locked ? 'LOCKED' : 'UNLOCKED'}<br/>
        ${node.id === state.currentNodeId ? 'Current Position' : connected ? 'Connected (Click to access)' : 'Not directly connected'}
      `;
      dom.nodeTooltip.style.left = `${Math.min(rect.width - 210, ox + 14)}px`;
      dom.nodeTooltip.style.top = `${Math.max(12, oy - 12)}px`;
      dom.nodeTooltip.classList.remove('hidden');
    } else {
      dom.nodeTooltip.classList.add('hidden');
    }
  });

  dom.netCanvas.addEventListener('mouseleave', () => {
    mapRenderer.hoveredNodeId = null;
    dom.nodeTooltip.classList.add('hidden');
  });

  // Dashboard Bottom & Map Tool Buttons
  dom.btnBack.addEventListener('click', handleBackPop);
  dom.btnBfs.addEventListener('click', handleFindShortestPath);
  document.getElementById('btn-close-bfs').addEventListener('click', clearBfsOverlay);
  document.getElementById('btn-fit-map').addEventListener('click', () => {
    AudioEngine.playClick();
    mapRenderer.resize();
  });
  document.getElementById('btn-view-adj').addEventListener('click', () => {
    AudioEngine.playClick();
    initDsaLab();
    document.getElementById('adj-level-select').value = String(state.currentLevelId);
    renderAdjListLab(state.currentLevelId);
    dom.dsaModal.classList.remove('hidden');
  });

  document.getElementById('btn-instructions').addEventListener('click', () => {
    AudioEngine.playClick();
    dom.howtoModal.classList.remove('hidden');
  });

  document.getElementById('btn-pause').addEventListener('click', () => {
    AudioEngine.playClick();
    state.paused = true;
    dom.pauseModal.classList.remove('hidden');
  });

  // Quiz Modal Buttons
  dom.btnQuizHint.addEventListener('click', () => {
    if (state.hintsLeft <= 0 || state.hintUsedOnCurrentQuestion) return;
    state.hintsLeft -= 1;
    state.score = Math.max(0, state.score - 25);
    state.hintUsedOnCurrentQuestion = true;
    dom.quizHintBox.classList.remove('hidden');
    dom.quizHintsRemaining.textContent = state.hintsLeft;
    dom.btnQuizHint.disabled = true;
    AudioEngine.playClick();
    updateHUD();
  });

  dom.btnQuizRetry.addEventListener('click', () => {
    AudioEngine.playClick();
    const targetNode = state.graph.getNode(state.pendingTargetNodeId);
    if (targetNode) loadNextQuizQuestion(targetNode);
  });

  dom.btnQuizContinue.addEventListener('click', () => {
    dom.quizModal.classList.add('hidden');
    if (state.pendingTargetNodeId) {
      const id = state.pendingTargetNodeId;
      state.pendingTargetNodeId = null;
      travelToNode(id);
    }
  });

  function closeQuizAbort() {
    AudioEngine.playClick();
    dom.quizModal.classList.add('hidden');
    state.pendingTargetNodeId = null;
  }
  dom.btnQuizAbort.addEventListener('click', closeQuizAbort);
  document.getElementById('btn-quiz-close').addEventListener('click', closeQuizAbort);

  // Shortest Path Challenge Proceed -> Open Final Breach Quiz on Main Server
  dom.btnChallengeProceed.addEventListener('click', () => {
    dom.challengeModal.classList.add('hidden');
    const mainNode = state.graph.getNode(state.levelConfig.mainServer);
    if (mainNode && mainNode.locked) {
      openSecurityQuiz(mainNode);
    } else if (mainNode) {
      travelToNode(mainNode.id);
    }
  });

  // HowTo & DSA Modal Closers
  document.getElementById('btn-howto-close').addEventListener('click', () => dom.howtoModal.classList.add('hidden'));
  document.getElementById('btn-howto-ok').addEventListener('click', () => dom.howtoModal.classList.add('hidden'));
  document.getElementById('btn-dsa-close').addEventListener('click', () => dom.dsaModal.classList.add('hidden'));

  // Pause Menu Buttons
  document.getElementById('btn-resume').addEventListener('click', () => {
    AudioEngine.playClick();
    state.paused = false;
    dom.pauseModal.classList.add('hidden');
  });
  document.getElementById('btn-restart-pause').addEventListener('click', () => {
    AudioEngine.playClick();
    startLevel(state.currentLevelId);
  });
  document.getElementById('btn-pause-dsa').addEventListener('click', () => {
    AudioEngine.playClick();
    initDsaLab();
    dom.dsaModal.classList.remove('hidden');
  });
  document.getElementById('btn-exit-home').addEventListener('click', () => {
    AudioEngine.playClick();
    state.gameActive = false;
    stopTimers();
    closeAllModals();
    refreshHomeUI();
    showScreen('home');
  });

  // Victory & Game Over Buttons
  dom.btnNextLevel.addEventListener('click', () => {
    AudioEngine.playClick();
    const next = Math.min(3, state.currentLevelId + 1);
    state.selectedHomeLevel = next;
    startLevel(next);
  });
  document.getElementById('btn-play-again').addEventListener('click', () => {
    AudioEngine.playClick();
    startLevel(state.currentLevelId);
  });
  document.getElementById('btn-victory-home').addEventListener('click', () => {
    AudioEngine.playClick();
    refreshHomeUI();
    showScreen('home');
  });
  document.getElementById('btn-retry-level').addEventListener('click', () => {
    AudioEngine.playClick();
    startLevel(state.currentLevelId);
  });
  document.getElementById('btn-gameover-home').addEventListener('click', () => {
    AudioEngine.playClick();
    refreshHomeUI();
    showScreen('home');
  });

  // DSA Learning Mode Tabs & Lab Controls
  document.querySelectorAll('.dsa-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.dsa-tab').forEach((t) => t.classList.remove('active'));
      document.querySelectorAll('.dsa-tab-panel').forEach((p) => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`tab-${tab.dataset.tab}`).classList.add('active');
      AudioEngine.playClick();
    });
  });

  document.getElementById('adj-level-select').addEventListener('change', (e) => {
    renderAdjListLab(parseInt(e.target.value, 10));
  });

  let labNodeCounter = 1;
  document.getElementById('lab-stack-push').addEventListener('click', () => {
    labStack.push(`N${labNodeCounter++}`);
    AudioEngine.playStackPush();
    renderStackLab();
  });
  document.getElementById('lab-stack-pop').addEventListener('click', () => {
    labStack.pop();
    AudioEngine.playStackPop();
    renderStackLab();
  });
  document.getElementById('lab-stack-reset').addEventListener('click', () => {
    labNodeCounter = 1;
    resetStackLab();
  });

  let labQueueCounter = 1;
  document.getElementById('lab-queue-enq').addEventListener('click', () => {
    labQueue.enqueue(`N${labQueueCounter++}`);
    AudioEngine.playBfsPulse();
    renderQueueLab();
  });
  document.getElementById('lab-queue-deq').addEventListener('click', () => {
    labQueue.dequeue();
    AudioEngine.playStackPop();
    renderQueueLab();
  });
  document.getElementById('lab-queue-reset').addEventListener('click', () => {
    labQueueCounter = 1;
    resetQueueLab();
  });

  document.getElementById('lab-bfs-step').addEventListener('click', () => {
    AudioEngine.playBfsPulse();
    stepBfsLab();
  });
  document.getElementById('lab-bfs-run').addEventListener('click', () => {
    AudioEngine.playUnlock();
    runFullBfsLab();
  });
  document.getElementById('lab-bfs-reset').addEventListener('click', resetBfsLab);

  // Initialize Home Screen
  refreshHomeUI();
})();

