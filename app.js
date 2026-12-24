(function () {
  "use strict";

  const data = window.GAME_DATA;
  const app = document.getElementById("app");
  const timer = document.getElementById("timer");
  const snow = document.getElementById("snow");
  const state = {
    screen: "intro",
    missionIndex: 0,
    taskIndex: 0,
    answers: {},
    completedMissions: [],
    codeDigits: [],
    startedAt: null,
    elapsedSeconds: 0,
    timerId: null,
    hintVisible: false,
    selectedChoice: null,
    photoOrder: [],
    timeMachineDisplay: [],
    gifts: [],
    bonusRevealed: false,
    selectedGift: null,
    previousGift: null,
    redrawUsed: false,
    redrawMode: false
  };

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function normalize(value) {
    return String(value).toLocaleLowerCase("ko-KR").replace(/[\s.,!?·\-_/()[\]{}'"“”‘’]/g, "");
  }

  function shuffle(items) {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = result[i];
      result[i] = result[j];
      result[j] = temp;
    }
    return result;
  }

  function makeSnow() {
    const count = window.matchMedia("(max-width: 600px)").matches ? 20 : 34;
    for (let i = 0; i < count; i += 1) {
      const flake = document.createElement("span");
      flake.className = "snowflake";
      flake.textContent = i % 4 === 0 ? "✦" : "•";
      flake.style.left = Math.random() * 100 + "%";
      flake.style.opacity = String(.25 + Math.random() * .52);
      flake.style.fontSize = (5 + Math.random() * 8) + "px";
      flake.style.setProperty("--drift", ((Math.random() - .5) * 90) + "px");
      flake.style.animationDuration = (9 + Math.random() * 15) + "s";
      flake.style.animationDelay = (-Math.random() * 20) + "s";
      snow.appendChild(flake);
    }
  }

  function setTimer() {
    if (state.startedAt === null) return;
    state.elapsedSeconds = Math.floor((Date.now() - state.startedAt) / 1000);
    const minutes = Math.floor(state.elapsedSeconds / 60).toString().padStart(2, "0");
    const seconds = (state.elapsedSeconds % 60).toString().padStart(2, "0");
    timer.textContent = minutes + ":" + seconds;
  }

  function startTimer() {
    state.startedAt = Date.now();
    timer.hidden = false;
    setTimer();
    state.timerId = window.setInterval(setTimer, 1000);
  }

  function stopTimer() {
    setTimer();
    if (state.timerId !== null) window.clearInterval(state.timerId);
    state.timerId = null;
  }

  function transition(markup) {
    app.innerHTML = markup;
    const screen = app.firstElementChild;
    if (screen) screen.focus({ preventScroll: true });
  }

  function renderIntro() {
    state.screen = "intro";
    timer.hidden = true;
    transition(`
      <section class="screen hero" tabindex="-1">
        <div class="hero-ornament" aria-hidden="true">❄</div>
        <p class="eyebrow">A CHRISTMAS ESCAPE GAME · 600 DAYS TOGETHER</p>
        <h1>THE 600 DAYS<span>MISSION</span></h1>
        <div class="rule"></div>
        <p class="lede">${escapeHTML(data.opening)}</p>
        <p class="muted">${escapeHTML(data.subtitle)}</p>
        <p class="ornament-line" aria-hidden="true">✶　✦　✶</p>
        <button class="button gold" id="start-game" type="button">미션 시작하기 <span aria-hidden="true">→</span></button>
        <div class="stamp">DEC 24 · OUR 600 DAYS</div>
      </section>
    `);
    document.getElementById("start-game").addEventListener("click", function () {
      state.missionIndex = 0;
      state.taskIndex = 0;
      state.answers = {};
      state.completedMissions = [];
      state.codeDigits = [];
      state.hintVisible = false;
      state.selectedChoice = null;
      state.photoOrder = [];
      state.gifts = shuffle(data.gifts);
      state.timeMachineDisplay = shuffle(data.photos.timeMachine);
      state.bonusRevealed = false;
      state.selectedGift = null;
      state.previousGift = null;
      state.redrawUsed = false;
      state.redrawMode = false;
      startTimer();
      renderMission();
    });
  }

  function totalTasks() {
    return data.missions.reduce(function (sum, mission) { return sum + mission.tasks.length; }, 0);
  }

  function completedTasks() {
    let total = 0;
    for (let i = 0; i < state.missionIndex; i += 1) total += data.missions[i].tasks.length;
    return total + state.taskIndex;
  }

  function photoMarkup(src, caption, variant) {
    const label = escapeHTML(caption);
    return `<div class="photo-frame ${variant || ""}">
      <img src="${escapeHTML(src)}" alt="${label}" onerror="this.hidden=true;this.nextElementSibling.hidden=false">
      <div class="photo-placeholder" hidden><div><b>사진을 기다리는 중</b><span>assets/images 폴더에 사진을 추가하면 여기에 보여요.</span></div></div>
      <div class="photo-caption">${label}</div>
    </div>`;
  }

  function renderTaskControl(task) {
    const savedAnswer = state.answers[state.missionIndex + ":" + state.taskIndex];
    if (task.type === "choice") {
      return `<div class="choice-list" role="group" aria-label="정답 선택">${task.choices.map(function (choice, index) {
        return `<button class="choice ${state.selectedChoice === choice ? "selected" : ""}" type="button" data-choice="${escapeHTML(choice)}"><span class="choice-index">${String(index + 1).padStart(2, "0")}</span>${escapeHTML(choice)}</button>`;
      }).join("")}</div><div class="button-row"><button class="button gold full" id="submit-answer" type="button">선택한 답 확인</button></div>`;
    }
    if (task.type === "order") {
      const photos = state.timeMachineDisplay;
      const orderPosition = state.photoOrder;
      return `<div class="order-grid">${photos.map(function (photo) {
        const selectedAt = orderPosition.indexOf(photo.id);
        const missing = selectedAt === -1;
        return `<button class="photo-card ${photo.orientation === "portrait" ? "portrait" : ""} ${missing ? "" : "selected"}" type="button" data-photo-id="${escapeHTML(photo.id)}" aria-label="${escapeHTML(photo.label)}${missing ? "" : ", 순서 " + (selectedAt + 1)}">
          ${missing ? "" : `<span class="order-number">${selectedAt + 1}</span>`}
          <img src="${escapeHTML(photo.src)}" alt="${escapeHTML(photo.label)}" onerror="this.hidden=true;this.nextElementSibling.hidden=false">
          <div class="photo-placeholder" hidden><div><b>${escapeHTML(photo.label)}</b><span>assets/images 폴더에서 사진을 추가해 주세요.</span></div></div>
          <span class="photo-label">${escapeHTML(photo.label)}</span>
        </button>`;
      }).join("")}</div>
      <div class="button-row"><button class="button ghost" id="clear-order" type="button">순서 지우기</button><button class="button gold" id="submit-answer" type="button">순서 확인</button></div>`;
    }
    const isEssay = task.type === "essay";
    const placeholder = isEssay ? "마음을 담아 적어주세요." : "정답을 입력하세요.";
    return `<form id="answer-form">
      ${isEssay
        ? `<textarea class="answer-area" id="answer-input" placeholder="${placeholder}" required>${escapeHTML(savedAnswer || "")}</textarea>`
        : `<div class="answer-row"><input class="answer-input" id="answer-input" type="text" autocomplete="off" value="${escapeHTML(savedAnswer || "")}" ${task.type === "text" ? 'autocapitalize="off"' : ""} placeholder="${placeholder}" required><button class="button gold answer-button" type="submit">확인</button></div>`}
      ${isEssay ? '<div class="button-row"><button class="button gold full" type="submit">마음 전하기</button></div>' : ""}
    </form>`;
  }

  function renderMission(feedback, isError) {
    state.screen = "mission";
    const mission = data.missions[state.missionIndex];
    const task = mission.tasks[state.taskIndex];
    const savedAnswer = state.answers[state.missionIndex + ":" + state.taskIndex];
    const completed = completedTasks();
    const progress = Math.round(completed / totalTasks() * 100);
    const photo = task.type === "photo"
      ? photoMarkup(data.photos[task.photo], "우리의 추억", task.photo === "secret" ? "zoom" : "")
      : "";
    const taskIndexLabel = mission.tasks.length > 1
      ? `<p class="task-count">QUESTION ${String(state.taskIndex + 1).padStart(2, "0")} / ${String(mission.tasks.length).padStart(2, "0")}</p>`
      : "";
    const hint = state.hintVisible ? `<div class="hint-box" id="hint-text">힌트 · ${escapeHTML(task.hint || "천천히 생각해 보세요.")}</div>` : "";
    const feedbackMarkup = feedback ? `<div class="feedback ${isError ? "error" : "success"}" role="status">${escapeHTML(feedback)}</div>` : "";

    transition(`
      <section class="screen mission-shell" tabindex="-1">
        <div class="mission-top">
          <div><p class="eyebrow">MISSION ${String(state.missionIndex + 1).padStart(2, "0")} / ${String(data.missions.length).padStart(2, "0")}</p><h2>${escapeHTML(mission.title)}</h2></div>
          <span class="mission-count">${completed}/${totalTasks()} CLEARED</span>
        </div>
        <div class="progress-track" role="progressbar" aria-label="전체 미션 진행률" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="100"><div class="progress-fill" style="width:${progress}%"></div></div>
        <article class="card">
          <p class="chapter">${escapeHTML(mission.chapter)}</p>
          <p class="mission-desc">${escapeHTML(mission.description)}</p>
          ${taskIndexLabel}
          <p class="task-prompt">${escapeHTML(task.prompt)}</p>
          ${photo}
          ${task.type === "order" ? `<p class="mission-desc">선택한 순서: ${state.photoOrder.length ? state.photoOrder.map(function (_, i) { return (i + 1) + "번째"; }).join(" · ") : "아직 선택하지 않았어요"}</p>` : ""}
          ${renderTaskControl(task)}
          ${feedbackMarkup}
          ${hint}
          <div class="button-row">
            <button class="button ghost" id="previous-task" type="button" ${state.missionIndex === 0 && state.taskIndex === 0 ? "disabled" : ""}>← 이전 문제</button>
            <button class="button ghost" id="show-hint" type="button">${state.hintVisible ? "힌트 숨기기" : "힌트 보기"}</button>
          </div>
        </article>
        ${state.codeDigits.length ? `<div class="code-digits" aria-label="획득한 비밀번호 숫자">${state.codeDigits.map(function (digit) { return `<span class="code-digit">${escapeHTML(digit)}</span>`; }).join("")}</div>` : ""}
      </section>
    `);

    document.getElementById("show-hint").addEventListener("click", function () {
      state.hintVisible = !state.hintVisible;
      renderMission();
    });
    document.getElementById("previous-task").addEventListener("click", goPrevious);

    if (task.type === "choice") {
      app.querySelectorAll("[data-choice]").forEach(function (button) {
        button.addEventListener("click", function () {
          state.selectedChoice = button.dataset.choice;
          app.querySelectorAll("[data-choice]").forEach(function (item) { item.classList.toggle("selected", item === button); });
        });
      });
      document.getElementById("submit-answer").addEventListener("click", function () {
        if (state.selectedChoice === null) return renderMission("답을 하나 선택해 주세요.", true);
        checkAnswer(task, state.selectedChoice);
      });
    } else if (task.type === "order") {
      app.querySelectorAll("[data-photo-id]").forEach(function (button) {
        button.addEventListener("click", function () {
          const id = button.dataset.photoId;
          const index = state.photoOrder.indexOf(id);
          if (index >= 0) state.photoOrder.splice(index, 1);
          else if (state.photoOrder.length < data.photos.timeMachine.length) state.photoOrder.push(id);
          renderMission();
        });
      });
      document.getElementById("clear-order").addEventListener("click", function () {
        state.photoOrder = [];
        renderMission();
      });
      document.getElementById("submit-answer").addEventListener("click", function () {
        if (state.photoOrder.length !== task.order.length) return renderMission("사진 네 장을 모두 순서대로 골라주세요.", true);
        checkAnswer(task, state.photoOrder);
      });
    } else {
      const form = document.getElementById("answer-form");
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        const input = document.getElementById("answer-input");
        checkAnswer(task, input.value);
      });
    }
  }

  function checkAnswer(task, value) {
    let correct = false;
    if (task.type === "order") {
      correct = Array.isArray(value) && value.length === task.order.length && value.every(function (id, index) { return id === task.order[index]; });
    } else if (task.type === "essay") {
      correct = String(value).trim().length > 0;
    } else if (task.type === "choice") {
      correct = normalize(task.answer) === normalize(value);
    } else {
      const answers = Array.isArray(task.answer) ? task.answer : [task.answer];
      correct = answers.some(function (answer) { return normalize(answer) === normalize(value); });
    }
    if (!correct) {
      state.hintVisible = false;
      renderMission("아직 정답이 아니에요. 다시 한번 기억을 떠올려 보세요.", true);
      return;
    }
    state.hintVisible = false;
    state.answers[state.missionIndex + ":" + state.taskIndex] = value;
    state.taskIndex += 1;
    state.selectedChoice = null;
    state.photoOrder = [];
    if (state.taskIndex >= data.missions[state.missionIndex].tasks.length) {
      completeMission();
      return;
    }
    renderMission("정답이에요. 다음 추억으로 넘어가요.", false);
  }

  function completeMission() {
    const mission = data.missions[state.missionIndex];
    state.completedMissions.push(state.missionIndex);
    state.codeDigits.push(mission.digit);
    state.taskIndex = 0;
    state.missionIndex += 1;
    state.selectedChoice = null;
    state.photoOrder = [];
    state.hintVisible = false;
    if (state.missionIndex >= data.missions.length) renderLock();
    else renderMission("미션 성공! 비밀번호 숫자 " + mission.digit + "을(를) 획득했어요.", false);
  }

  function goPrevious() {
    if (state.missionIndex >= data.missions.length) {
      state.missionIndex = data.missions.length - 1;
      state.taskIndex = data.missions[state.missionIndex].tasks.length - 1;
    } else if (state.taskIndex > 0) {
      state.taskIndex -= 1;
    } else if (state.missionIndex > 0) {
      state.missionIndex -= 1;
      state.taskIndex = data.missions[state.missionIndex].tasks.length - 1;
    } else {
      return;
    }

    state.completedMissions = state.completedMissions.slice(0, state.missionIndex);
    state.codeDigits = state.codeDigits.slice(0, state.missionIndex);
    const task = data.missions[state.missionIndex].tasks[state.taskIndex];
    const savedAnswer = state.answers[state.missionIndex + ":" + state.taskIndex];
    state.selectedChoice = task.type === "choice" ? savedAnswer || null : null;
    state.photoOrder = task.type === "order" && Array.isArray(savedAnswer) ? savedAnswer.slice() : [];
    state.hintVisible = false;
    renderMission();
  }

  function renderLock(feedback, unlocked) {
    state.screen = "lock";
    const digits = state.codeDigits.map(function (digit) { return `<span class="code-digit">${escapeHTML(digit)}</span>`; }).join("");
    transition(`
      <section class="screen narrow lock-panel" tabindex="-1">
        <p class="eyebrow">FINAL SECURITY CHECK</p>
        <div class="lock-icon ${unlocked ? "unlocked" : ""}" aria-hidden="true">${unlocked ? "🔓" : "🔒"}</div>
        <h2>${unlocked ? "상자가 열렸어요" : "마지막 자물쇠"}</h2>
        <p class="lede">${unlocked ? "600일의 기억으로 잠금장치를 해제했어요." : "미션마다 받은 숫자를 순서대로 입력해 주세요."}</p>
        <div class="code-digits">${digits}</div>
        ${unlocked ? `<div class="button-row" style="justify-content:center"><button class="button gold" id="go-draw" type="button">럭키드로우 입장 <span aria-hidden="true">→</span></button><button class="button ghost" id="previous-task" type="button">← 마지막 미션으로</button></div>` : `
          <form id="pin-form">
            <label class="sr-only" for="pin">비밀번호 입력</label>
            <input class="pin-input" id="pin" type="tel" inputmode="numeric" autocomplete="one-time-code" maxlength="${data.passcode.length}" placeholder="${"•".repeat(data.passcode.length)}">
            ${feedback ? `<div class="feedback error" role="status">${escapeHTML(feedback)}</div>` : ""}
            <div class="button-row" style="justify-content:center"><button class="button gold" type="submit">선물 상자 열기</button><button class="button ghost" id="previous-task" type="button">← 마지막 미션으로</button></div>
          </form>
        `}
      </section>
    `);
    if (unlocked) {
      document.getElementById("go-draw").addEventListener("click", renderDraw);
      document.getElementById("previous-task").addEventListener("click", goPrevious);
      return;
    }
    document.getElementById("previous-task").addEventListener("click", goPrevious);
    document.getElementById("pin-form").addEventListener("submit", function (event) {
      event.preventDefault();
      const pin = document.getElementById("pin").value.trim();
      if (pin === data.passcode) {
        renderLock("", true);
      } else {
        renderLock("비밀번호가 맞지 않아요. 획득한 숫자를 다시 확인해 주세요.");
        document.getElementById("pin").focus();
      }
    });
  }

  function renderDraw(feedback) {
    state.screen = "draw";
    if (!state.bonusRevealed) {
      transition(`
        <section class="screen narrow" tabindex="-1">
          <p class="eyebrow">LUCKY DRAW · FIRST REVEAL</p>
          <h2>숨겨진 행운을 열어보세요</h2>
          <p class="muted">상자는 하나뿐이에요. 먼저 한 번 열어 특별한 당첨권을 확인하세요.</p>
          <button class="gift-box single-draw" id="reveal-bonus" type="button" aria-label="숨겨진 보너스 당첨권 열기">
            <span class="box-icon" aria-hidden="true">🎁</span>
            <span class="box-number">LUCKY BOX</span>
            <span class="box-number">한 번 열기</span>
          </button>
        </section>
      `);
      document.getElementById("reveal-bonus").addEventListener("click", function () {
        state.bonusRevealed = true;
        renderDraw();
      });
      return;
    }

    const boxes = state.gifts.map(function (gift, index) {
      const opened = state.selectedGift === index;
      const unavailable = state.redrawMode && index === state.previousGift;
      return `<button class="gift-box ${opened ? "opened" : ""}" type="button" data-gift-index="${index}" ${state.selectedGift !== null || unavailable ? "disabled" : ""} aria-label="선물 상자 ${index + 1}${unavailable ? ", 다시 뽑기에서 제외됨" : ""}">
        <span class="box-icon" aria-hidden="true">${opened ? "✦" : "🎁"}</span><span class="box-number">BOX ${String(index + 1).padStart(2, "0")}</span>
      </button>`;
    }).join("");
    const result = state.selectedGift === null ? "" : `
      <div class="draw-result" role="status">
        <div class="gift-emoji" aria-hidden="true">🎉</div><p class="eyebrow">YOU UNLOCKED</p>
        <h3>${escapeHTML(state.gifts[state.selectedGift])}</h3>
        <p>${state.redrawUsed ? "다시 뽑은 선물이에요. 이제 교환권을 확인해 보세요." : "첫 선물을 확인했어요. 마음에 들지 않는다면 한 번 다시 뽑을 수 있어요."}</p>
        <div class="draw-actions">
          ${!state.redrawUsed ? '<button class="button ghost" id="redraw" type="button">다시 뽑기 · 1회</button>' : ""}
          <button class="button gold" id="finish-draw" type="button">이 선물로 교환권 받기</button>
        </div>
      </div>`;

    transition(`
      <section class="screen" tabindex="-1">
        <p class="eyebrow">LUCKY DRAW · YOUR CHRISTMAS GIFT</p>
        <h2>행운의 선물을 뽑아보세요</h2>
        <p class="muted">특별 당첨권을 획득했어요! 이제 아래 여섯 상자 중 하나를 골라주세요.</p>
        <div class="ticket"><div class="ticket-label">SPECIAL DRAW · BONUS TICKET</div><h3>💋 ${escapeHTML(data.bonusGift)}</h3><p>다시 뽑기 1회를 사용해 다른 선물 상자를 선택할 수도 있어요.</p></div>
        <div class="gift-grid" aria-label="선물 상자">${boxes}</div>
        ${feedback ? `<div class="feedback" role="status">${escapeHTML(feedback)}</div>` : ""}
        ${result}
      </section>
    `);

    app.querySelectorAll("[data-gift-index]").forEach(function (box) {
      box.addEventListener("click", function () {
        if (state.selectedGift !== null) return;
        state.selectedGift = Number(box.dataset.giftIndex);
        renderDraw();
      });
    });
    if (state.selectedGift !== null && !state.redrawUsed) {
      document.getElementById("redraw").addEventListener("click", function () {
        state.previousGift = state.selectedGift;
        state.selectedGift = null;
        state.redrawMode = true;
        state.redrawUsed = true;
        renderDraw("다시 뽑기를 사용했어요. 다른 상자 하나를 선택하세요.");
      });
    }
    if (state.selectedGift !== null) {
      document.getElementById("finish-draw").addEventListener("click", function () {
        stopTimer();
        renderEnding();
      });
    }
  }

  function renderEnding() {
    state.screen = "ending";
    const timeLabel = timer.textContent;
    const essayAnswers = [];
    data.missions.forEach(function (mission, missionIndex) {
      mission.tasks.forEach(function (task, taskIndex) {
        if (task.type !== "essay") return;
        const answer = state.answers[missionIndex + ":" + taskIndex];
        if (!answer) return;
        essayAnswers.push(`
          <article class="answer-entry">
            <p class="chapter">${escapeHTML(mission.title)}</p>
            <h3>${escapeHTML(task.prompt)}</h3>
            <p class="answer-text">${escapeHTML(answer)}</p>
          </article>
        `);
      });
    });
    const imageMarkup = `<div class="polaroid">
      <img src="${escapeHTML(data.photos.couple)}" alt="두 사람의 커플 사진" onerror="this.hidden=true;this.nextElementSibling.hidden=false">
      <div class="photo-placeholder" hidden><div><b>둘만의 사진</b><span>assets/images/couple.jpg를 추가하면 이곳에 표시돼요.</span></div></div>
      <p class="polaroid-caption">우리의 600일, 그리고 앞으로</p>
    </div>`;
    transition(`
      <section class="screen" tabindex="-1">
        <p class="eyebrow">MISSION COMPLETE · MERRY CHRISTMAS</p>
        <h2>600일의 모험,<br>우리의 다음 장으로</h2>
        <p class="completion-time">CLEAR TIME · ${escapeHTML(timeLabel)}</p>
        <div class="end-layout">
          ${imageMarkup}
          <div>
            <div class="letter">${escapeHTML(data.letter)}</div>
            <p class="serif" style="color:var(--gold-light);line-height:1.9">크리스마스와 우리의 600일을 축하해.<br>앞으로도 가장 좋아하는 사람이 되어줘. ♥</p>
          </div>
        </div>
        <details class="answer-review">
          <summary>내가 적은 주관식 답변 보기 <span>(${essayAnswers.length}개)</span></summary>
          <div class="answer-list">${essayAnswers.length ? essayAnswers.join("") : '<p class="muted">작성한 답변이 없어요.</p>'}</div>
        </details>
        <div class="voucher" id="voucher">
          <div class="voucher-head"><span>LOVE GIFT VOUCHER</span><span>NO. 600-1224</span></div>
          <h3>크리스마스 선물 교환권</h3>
          <div class="voucher-prize">${escapeHTML(state.gifts[state.selectedGift])}<br>+ ${escapeHTML(data.bonusGift)}</div>
          <small>${escapeHTML(data.names.girlfriend)} ♥ ${escapeHTML(data.names.boyfriend)} · THE 600 DAYS MISSION</small>
        </div>
        <div class="button-row end-actions">
          <button class="button gold" id="save-voucher" type="button">교환권 이미지 저장</button>
          <button class="button ghost" id="restart-game" type="button">처음부터 다시 하기</button>
        </div>
        <p class="muted" id="save-status" role="status"></p>
      </section>
    `);
    document.getElementById("save-voucher").addEventListener("click", saveVoucher);
    document.getElementById("restart-game").addEventListener("click", function () {
      if (state.timerId !== null) window.clearInterval(state.timerId);
      state.timerId = null;
      state.startedAt = null;
      state.selectedGift = null;
      state.previousGift = null;
      state.bonusRevealed = false;
      state.redrawUsed = false;
      state.redrawMode = false;
      renderIntro();
    });
  }

  function wrapCanvasText(context, text, x, y, maxWidth, lineHeight) {
    const words = text.split("");
    let line = "";
    words.forEach(function (char) {
      const testLine = line + char;
      if (context.measureText(testLine).width > maxWidth && line) {
        context.fillText(line, x, y);
        line = char;
        y += lineHeight;
      } else line = testLine;
    });
    if (line) context.fillText(line, x, y);
  }

  function saveVoucher() {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 760;
    const context = canvas.getContext("2d");
    if (!context) {
      document.getElementById("save-status").textContent = "이미지를 만들 수 없어요. 화면을 캡처해 저장해 주세요.";
      return;
    }
    context.fillStyle = "#17251e";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = "#c8a767";
    context.lineWidth = 3;
    context.strokeRect(34, 34, canvas.width - 68, canvas.height - 68);
    context.strokeStyle = "rgba(200,167,103,.45)";
    context.lineWidth = 1;
    context.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);
    context.textAlign = "center";
    context.fillStyle = "#e2c98e";
    context.font = "500 24px sans-serif";
    context.fillText("THE 600 DAYS MISSION  ·  CHRISTMAS EDITION", 600, 125);
    context.fillStyle = "#f3eddf";
    context.font = "700 48px sans-serif";
    context.fillText("크리스마스 선물 교환권", 600, 235);
    context.fillStyle = "#c8a767";
    context.font = "700 38px sans-serif";
    wrapCanvasText(context, state.gifts[state.selectedGift], 600, 345, 940, 54);
    context.fillStyle = "#e2c98e";
    context.font = "500 27px sans-serif";
    context.fillText("+ " + data.bonusGift, 600, 450);
    context.fillStyle = "#d3d2c2";
    context.font = "400 24px sans-serif";
    context.fillText(data.names.girlfriend + " ♥ " + data.names.boyfriend, 600, 555);
    context.fillStyle = "rgba(243,237,223,.65)";
    context.font = "400 19px sans-serif";
    context.fillText("600일의 사랑과 크리스마스를 축하해요", 600, 615);
    canvas.toBlob(function (blob) {
      if (!blob) {
        document.getElementById("save-status").textContent = "이미지 저장에 실패했어요. 화면 캡처를 이용해 주세요.";
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "600-days-gift-voucher.png";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      document.getElementById("save-status").textContent = "교환권 이미지를 저장했어요.";
    }, "image/png");
  }

  document.getElementById("home-link").addEventListener("click", function (event) {
    event.preventDefault();
    if (state.screen === "intro") return;
    if (window.confirm("처음 화면으로 돌아가면 진행 중인 미션은 저장되지 않아요. 돌아갈까요?")) {
      if (state.timerId !== null) window.clearInterval(state.timerId);
      state.timerId = null;
      state.startedAt = null;
      state.selectedGift = null;
      state.bonusRevealed = false;
      state.redrawUsed = false;
      state.redrawMode = false;
      renderIntro();
    }
  });

  makeSnow();
  if (new URLSearchParams(window.location.search).get("preview") === "lucky-draw") {
    state.gifts = shuffle(data.gifts);
    renderDraw();
  } else {
    renderIntro();
  }
}());
