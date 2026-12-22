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
    console.log("Multi-touch controls passed");
  } finally {
    await b.close();
  }
}
checkControls().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
