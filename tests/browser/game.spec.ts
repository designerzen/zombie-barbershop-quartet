import { test, expect } from "@playwright/test";

const shortSong = {
  name: "short.txt",
  mimeType: "text/plain",
  buffer: Buffer.from("200\n2\n0:60,64,55,48:hello\n1:62,65,59,43:world"),
};
async function importShortSong(
  page: import("@playwright/test").Page,
): Promise<void> {
  await page.getByText("Bring back an original song").click();
  await page.locator("#song-file").setInputFiles(shortSong);
  await expect(page.locator("#song-title")).toContainText("IMPORTED SONG");
}

test("demo completes a chorus, scores every target, and replays without saving personal best", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await importShortSong(page);
  await page.locator("#mode").selectOption("demo");
  await page.getByRole("button", { name: "Listen to the demo" }).click();
  await expect(page.locator("#stage-status")).toContainText("DEMO");
  await expect(page.getByRole("dialog")).toBeVisible({ timeout: 10000 });
  await expect(page.locator("#result-copy")).toContainText("2/2 notes · 100%");
  await expect(page.locator("#best")).toHaveText("0000");
  await page.getByRole("button", { name: "One more chorus" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.locator("#stage-status")).toContainText("DEMO");
  await page.getByRole("button", { name: "■ Stop" }).click();
  await expect(page.locator("#stage-status")).toContainText("READY");
  expect(errors).toEqual([]);
});

test("keyboard notes score, pause freezes audio time, and stop resets controls", async ({
  page,
}) => {
  await page.goto("/");
  await importShortSong(page);
  await page.locator("#mode").selectOption("keyboard");
  await page.getByRole("button", { name: "Start playing" }).click();
  await page.keyboard.down("a");
  await expect(page.locator("#pitch")).toHaveText("C");
  await page.getByRole("button", { name: "Ⅱ Pause" }).click();
  await expect(page.locator("#stage-status")).toContainText("PAUSED");
  const progress = await page.locator("#progress-text").textContent();
  await page.waitForTimeout(1200);
  await expect(page.locator("#progress-text")).toHaveText(progress!);
  await page.getByRole("button", { name: "▶ Resume" }).click();
  await expect(page.locator("#stage-status")).toContainText("KEYBOARD");
  await page.keyboard.down("a");
  await expect(page.locator("#pitch")).toHaveText("C");
  await expect(page.locator("#score")).not.toHaveText("0000", {
    timeout: 7000,
  });
  await page.keyboard.up("a");
  await page.getByRole("button", { name: "■ Stop" }).click();
  await expect(page.locator("#score")).toHaveText("0000");
  await expect(page.locator("#mode")).toBeEnabled();
  await expect(page.locator("#pitch")).toHaveText("—");
});

test("microphone permission failure recovers into keyboard mode", async ({
  page,
}) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      throw new DOMException("Denied", "NotAllowedError");
    };
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Start singing" }).click();
  await expect(page.locator("#message")).toContainText("permission was denied");
  await expect(page.locator("#mode")).toBeEnabled();
  await page.locator("#mode").selectOption("keyboard");
  await page.getByRole("button", { name: "Start playing" }).click();
  await expect(page.locator("#stage-status")).toContainText("KEYBOARD");
});

test("real Web Audio microphone graph detects a generated C and releases every track on stop", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = navigator.mediaDevices.getUserMedia.bind(
      navigator.mediaDevices,
    );
    navigator.mediaDevices.getUserMedia = async (constraints) => {
      // Still exercises permission/device acquisition; substitute deterministic input for pitch assertions.
      const hardware = await original(constraints);
      const context = new AudioContext();
      const oscillator = context.createOscillator();
      oscillator.frequency.value = 261.625565;
      const destination = context.createMediaStreamDestination();
      oscillator.connect(destination);
      oscillator.start();
      await context.resume();
      const stream = destination.stream;
      (window as any).__tracks = [
        ...stream.getTracks(),
        ...hardware.getTracks(),
      ];
      stream
        .getTracks()[0]!
        .addEventListener("ended", () => void context.close());
      const stop = stream.getTracks()[0]!.stop.bind(stream.getTracks()[0]);
      stream.getTracks()[0]!.stop = () => {
        stop();
        hardware.getTracks().forEach((track) => track.stop());
        void context.close();
      };
      return stream;
    };
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Start singing" }).click();
  await expect(page.locator("#stage-status")).toContainText("MICROPHONE");
  await expect(page.locator("#pitch")).toHaveText("C", { timeout: 7000 });
  await expect(page.locator("#frequency")).toContainText("262 Hz");
  await page.getByRole("button", { name: "■ Stop" }).click();
  expect(
    await page.evaluate(() =>
      (window as any).__tracks.every(
        (track: MediaStreamTrack) => track.readyState === "ended",
      ),
    ),
  ).toBe(true);
});

test("stop during a pending permission request releases a late stream", async ({
  page,
}) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      const context = new AudioContext();
      const stream = context.createMediaStreamDestination().stream;
      (window as any).__lateTracks = stream.getTracks();
      void context.close();
      return stream;
    };
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Start singing" }).click();
  await expect(page.locator("#stage-status")).toContainText("CONNECTING");
  await page.getByRole("button", { name: "■ Stop" }).click();
  await page.waitForTimeout(900);
  expect(
    await page.evaluate(() =>
      (window as any).__lateTracks.every(
        (track: MediaStreamTrack) => track.readyState === "ended",
      ),
    ),
  ).toBe(true);
  await expect(page.locator("#stage-status")).toContainText("READY");
});

test("mobile layout stays within the viewport and changing parts changes selection", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: /THE DEEP SLEEPER/ }).click();
  await expect(
    page.getByRole("button", { name: /THE DEEP SLEEPER/ }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.screenshot({ path: "test-results/mobile.png", fullPage: true });
});

test("desktop initial state renders without overflow or browser errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Stay dead. Sing alive." }),
  ).toBeVisible();
  await page.screenshot({ path: "test-results/desktop.png", fullPage: true });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});
