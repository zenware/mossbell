// Optional integration test against the built client. See README for Playwright setup.
const { chromium } = require("playwright"),
  { profile } = require("./src/profile.ts"),
  assert = require("node:assert/strict");
async function checkControls() {
  const b = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  try {
    const a = await b.newPage({
      viewport: { width: 844, height: 390 },
      isMobile: true,
      hasTouch: true,
    });
    a.setDefaultTimeout(4000);
    const errors = [];
    a.on("pageerror", (e) => errors.push(String(e)));
    await a.route("http://game.test/", (r) =>
      r.fulfill({
        path: process.cwd() + "/index.html",
        contentType: "text/html",
      }),
    );
    await a.addInitScript(
      (p) => {
        localStorage.setItem(
          "mossbell.book.1",
          JSON.stringify({ slots: [JSON.stringify(p), null, null], bank: [] }),
        );
        localStorage.setItem("mossbell.touch", "buttons");
        for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
          window.addEventListener(
            type,
            (e) => {
              if (window.skipPointerRelease && e.pointerType === "touch")
                e.stopImmediatePropagation();
            },
            true,
          );
      },
      profile("Pip", 0),
    );
    await a.goto("http://game.test/");
    await a.locator(".slots button").first().tap();
    const dev = await a.context().newCDPSession(a);
    const pts = {};
    for (const name of [
      "left",
      "right",
      "jump",
      "attack",
      "one",
      "two",
      "dash",
      "up",
    ]) {
      const rect = await a.locator("#" + name).boundingBox();
      pts[name] = {
        x: Math.round(rect.x + rect.width / 2),
        y: Math.round(rect.y + rect.height / 2),
      };
    }
    pts.off = { x: 380, y: 170 };
    const send = async (type, ...names) => {
      await dev.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: names.map((n, i) => ({ id: i + 1, ...pts[n] })),
      });
    };
    const held = () =>
      a
        .locator("footer .held")
        .evaluateAll((list) => list.map((e) => e.id).sort());
    const check = async (label, ids = []) => {
      await a.waitForTimeout(35);
      assert.deepEqual(await held(), ids.sort(), label);
    };
    await send("touchStart", "right");
    await check("running", ["right"]);
    await send("touchMove", "off");
    await check("off pad");
    await send("touchEnd");
    // Simulate losing all pointer release notifications while native touch events continue.
    await a.evaluate(() => (window.skipPointerRelease = true));
    await send("touchStart", "left");
    await send("touchStart", "left", "jump");
    await send("touchEnd");
    await check("missing pointer releases");
    await a.evaluate(() => (window.skipPointerRelease = false));
    for (const d of ["left", "right"]) {
      await send("touchStart", d);
      await send("touchStart", d, "attack");
      await dev.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [{ id: 1, ...pts[d] }],
      });
      await check("lift movement thumb first", ["attack"]);
      await send("touchEnd");
      await check("released both");
      await send("touchStart", d);
      for (const action of [
        "attack",
        "jump",
        "one",
        "two",
        "dash",
        "jump",
        "attack",
      ]) {
        await send("touchStart", d, action);
        await check("chord", [d, action]);
        await dev.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [{ id: 2, ...pts[action] }],
        });
        await check("still running", [d]);
      }
      await send("touchMove", "off");
      await check("slid off");
      await send("touchMove", d === "right" ? "left" : "right");
      await check("resumed", [d === "right" ? "left" : "right"]);
      await send("touchCancel");
      await check("cancel");
    }
    await a.keyboard.down("a");
    await send("touchStart", "attack");
    await send("touchEnd");
    await check("keyboard still down", ["left"]);
    await a.keyboard.up("a");
    await check("key release");
    await send("touchStart", "right");
    await a.evaluate(() => window.dispatchEvent(new Event("blur")));
    await check("blur");
    await send("touchEnd");
    assert.deepEqual(errors, []);

    const s = await b.newPage({
      viewport: { width: 844, height: 390 },
      isMobile: true,
      hasTouch: true,
    });
    s.setDefaultTimeout(4000);
    const stickErrors = [];
    s.on("pageerror", (e) => stickErrors.push(String(e)));
    await s.route("http://game.test/", (r) =>
      r.fulfill({
        path: process.cwd() + "/index.html",
        contentType: "text/html",
      }),
    );
    await s.addInitScript(
      (p) => {
        localStorage.setItem(
          "mossbell.book.1",
          JSON.stringify({ slots: [JSON.stringify(p), null, null], bank: [] }),
        );
        localStorage.setItem("mossbell.touch", "stick");
      },
      profile("Pip", 0),
    );
    await s.goto("http://game.test/");
    await s.locator(".slots button").first().tap();
    assert.ok(
      await s
        .locator("#hud")
        .evaluate((node) => node.classList.contains("stick")),
      "stick mode enabled",
    );
    const sdev = await s.context().newCDPSession(s);
    const pad = await s.locator("#pad").boundingBox();
    const cx = Math.round(pad.x + pad.width / 2),
      cy = Math.round(pad.y + pad.height / 2),
      sx = Math.round(pad.width * 0.34),
      sy = Math.round(pad.height * 0.34);
    const action = {};
    for (const name of ["jump", "attack", "one", "two", "dash"]) {
      const rect = await s.locator("#" + name).boundingBox();
      action[name] = {
        x: Math.round(rect.x + rect.width / 2),
        y: Math.round(rect.y + rect.height / 2),
      };
    }
    const active = new Map();
    const flush = (type) =>
      sdev.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: [...active.entries()].map(([id, p]) => ({
          id,
          x: p.x,
          y: p.y,
        })),
      });
    const down = async (id, p) => {
      active.set(id, p);
      await flush("touchStart");
    };
    const move = async (id, p) => {
      active.set(id, p);
      await flush("touchMove");
    };
    const up = async (id) => {
      const point = active.get(id);
      active.delete(id);
      await sdev.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [{ id, ...point }],
      });
    };
    const cancel = async () => {
      active.clear();
      await flush("touchCancel");
    };
    const sHeld = () =>
      s
        .locator("footer .held")
        .evaluateAll((list) => list.map((e) => e.id).sort());
    const checkStick = async (label, ids = []) => {
      await s.waitForTimeout(35);
      assert.deepEqual(await sHeld(), ids.sort(), label);
    };
    await down(1, { x: cx, y: cy });
    await checkStick("stick deadzone");
    await move(1, { x: cx + sx, y: cy });
    await checkStick("stick right", ["right"]);
    await move(1, { x: cx + sx + 140, y: cy + 8 });
    await checkStick("far drag keeps right", ["right"]);
    await down(2, action.jump);
    await checkStick("stick right plus jump", ["jump", "right"]);
    await up(2);
    await checkStick("jump released, stick stays", ["right"]);
    await down(2, action.attack);
    await checkStick("stick right plus attack", ["attack", "right"]);
    await up(2);
    await checkStick("attack released, stick stays", ["right"]);
    await move(1, { x: cx - sx, y: cy });
    await checkStick("drag reverses left", ["left"]);
    await move(1, { x: cx, y: cy - sy });
    await checkStick("push up", ["up"]);
    await move(1, { x: cx, y: cy + sy });
    await checkStick("push down", ["down"]);
    await up(1);
    await checkStick("stick released");
    await down(1, { x: cx, y: cy });
    await move(1, { x: cx + sx, y: cy });
    await cancel();
    await checkStick("stick cancel");
    await down(1, { x: cx, y: cy });
    await move(1, { x: cx + sx, y: cy });
    await checkStick("before blur", ["right"]);
    await s.evaluate(() => window.dispatchEvent(new Event("blur")));
    await checkStick("stick blur clears");
    await cancel();
    await s.keyboard.down("a");
    await checkStick("keyboard left", ["left"]);
    await down(1, { x: cx, y: cy });
    await move(1, { x: cx + sx, y: cy });
    await checkStick("keyboard plus stick", ["left", "right"]);
    await s.keyboard.up("a");
    await checkStick("stick survives keyboard release", ["right"]);
    await cancel();
    await checkStick("stick cleared");
    assert.deepEqual(stickErrors, []);
    console.log("Multi-touch controls passed");
  } finally {
    await b.close();
  }
}
checkControls().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
