// 星のきろく2 — 左右の親指と戦場のタップを別々のポインターで扱う。
// Copyright (c) 2026 Shinsuke Oouchi. See ../LICENSE.md.

function setupTouchControls(game, canvas) {
  const stick = document.getElementById("touchStick");
  const knob = document.getElementById("stickLabel");
  const fire = document.getElementById("touchFire");
  const missile = document.getElementById("touchMissile");
  const dash = document.getElementById("touchDash");
  const gravity = document.getElementById("touchGravity");
  const marker = document.getElementById("touchTarget");
  const input = game.input;
  const playing = () => game.state === GameState.PLAYING && !game.enemyManager.boss?.dead;
  const coarse = window.matchMedia("(pointer: coarse)");
  const contacts = new Map();

  function detectDevice() {
    const mobile = navigator.userAgentData?.mobile || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const enabled = navigator.maxTouchPoints > 0 && (coarse.matches || mobile);
    document.documentElement.classList.toggle("mobile-controls", enabled);
    reset();
  }

  function reset() {
    for (const surface of contacts.keys()) surface.classList.remove("held");
    contacts.clear();
    input.stick = input.target = null;
    input.touchFire = input.tapFire = input.touchMissile = input.tapMissile = false;
    knob.style.transform = "";
    marker.hidden = true;
  }

  function steer(event) {
    const rect = stick.getBoundingClientRect();
    const dx = event.clientX - rect.left - rect.width / 2;
    const dy = event.clientY - rect.top - rect.height / 2;
    const length = Math.hypot(dx, dy);
    const scale = Math.min(1, rect.width * .27 / (length || 1));
    knob.style.transform = `translate(${dx * scale}px, ${dy * scale}px)`;
    input.stick = length < rect.width * .08 ? null : { x: dx / length, y: dy / length };
  }

  function point(event) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left - canvas.clientLeft) * canvas.width / canvas.clientWidth;
    const y = (event.clientY - rect.top - canvas.clientTop) * canvas.height / canvas.clientHeight;
    input.target = game.player.destination(x, y);
    marker.style.left = 100 * input.target.x / canvas.width + "%";
    marker.style.top = 100 * input.target.y / canvas.height + "%";
    marker.hidden = false;
  }

  function press(event) {
    const surface = event.currentTarget;
    if (!playing() || event.button !== 0 || surface.disabled || contacts.has(surface)) return;
    if (surface === canvas && (contacts.has(stick) || event.pointerType === "mouse")) return;
    if (surface === stick && contacts.has(canvas)) return;
    contacts.set(surface, { id: event.pointerId, x: event.clientX, y: event.clientY,
      start: event.timeStamp, flightTime: game.player.flightTime });
    surface.setPointerCapture(event.pointerId);
    surface.classList.add("held");
    if (surface === stick) {
      input.target = null;
      steer(event);
    } else if (surface === missile) {
      input.touchMissile = input.tapMissile = true;
    } else {
      if (surface === canvas) point(event);
      // 次の描画より先に指を離しても、弾を一発分だけ予約する。
      input.touchFire = input.tapFire = true;
    }
  }

  function move(event) {
    const contact = contacts.get(event.currentTarget);
    if (event.pointerId !== contact?.id) return;
    if (event.currentTarget === stick) return steer(event);
    if (Math.hypot(event.clientX - contact.x, event.clientY - contact.y) > 6) contact.drag = true;
    if (contact.drag) point(event);
  }

  function release(event) {
    const surface = event.currentTarget;
    const contact = contacts.get(surface);
    if (event.pointerId !== contact?.id) return;
    contacts.delete(surface);
    surface.classList.remove("held");
    const cancelled = event.type !== "pointerup";
    if (surface === stick) {
      // 描画の合間に終わった方向タップでも一歩だけ進む。
      if (!cancelled && input.stick && contact.flightTime === game.player.flightTime) {
        const p = game.player;
        input.target = p.destination(p.x + input.stick.x * p.radius, p.y + input.stick.y * p.radius);
      }
      input.stick = null;
      knob.style.transform = "";
    } else if (surface === missile) {
      input.touchMissile = false;
      if (cancelled) input.tapMissile = false;
    } else {
      input.touchFire = contacts.has(canvas) || contacts.has(fire);
      const stop = surface === canvas && (contact.drag || event.timeStamp - contact.start >= 220);
      if (surface === canvas && (cancelled || stop)) input.target = null;
      if ((cancelled || stop) && !input.touchFire) input.tapFire = false;
    }
  }

  for (const surface of [canvas, stick, fire, missile]) {
    // ポーズなどで指の下の画面が変わっても、離した先のボタンを誤って押さない。
    surface.addEventListener("touchstart", event => event.preventDefault(), { passive: false });
    surface.addEventListener("contextmenu", event => event.preventDefault());
    surface.addEventListener("pointerdown", press);
    if (surface === canvas || surface === stick) surface.addEventListener("pointermove", move);
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
      surface.addEventListener(type, release);
    }
  }
  fire.addEventListener("click", event => {
    if (event.detail === 0 && playing()) input.tapFire = true;
  });
  missile.addEventListener("click", event => {
    if (event.detail === 0 && playing()) input.tapMissile = true;
  });
  dash.addEventListener("click", () => { if (playing()) game.tryDash(); });
  gravity.addEventListener("click", () => { if (playing()) game.deployGravityField(); });
  window.addEventListener("resize", reset);
  window.addEventListener("blur", reset);
  coarse.addEventListener("change", detectDevice);
  detectDevice();

  function sync() {
    if (game.enemyManager.boss?.dead && (contacts.size || input.target)) reset();
    if (!input.target && !marker.hidden) marker.hidden = true;
    const locked = !game.canEquip(Weapon.MISSILE);
    if (missile.disabled !== locked) missile.disabled = locked;
    dash.disabled = !playing() || game.player.isDashing || game.player.energy < game.player.dashCost;
    gravity.disabled = !playing() || game.gravityCooldown > 0;
    const time = game.gravityCooldown > 0 ? Math.ceil(game.gravityCooldown) + "s" : "";
    if (gravity.dataset.time !== time) gravity.dataset.time = time;
  }
  return { reset, sync };
}
