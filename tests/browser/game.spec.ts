import { test, expect } from "@playwright/test";

const pixel = (page: import("@playwright/test").Page, x: number, y: number) =>
  page.evaluate(
    ([x, y]) => {
      const canvas = document.getElementById("stage") as HTMLCanvasElement;
      const scale = canvas.width / canvas.clientWidth;
      return [
        ...canvas
          .getContext("2d")!
          .getImageData(Math.round(x! * scale), Math.round(y! * scale), 1, 1).data,
      ];
    },
    [x, y],
  );

test("draws the original tunnel: black stage, green spectrometer, expanding rings", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.setViewportSize({ width: 900, height: 600 });
  await page.goto("./");
  await expect(page).toHaveTitle("Zombie Barbershop Quartet");
  await expect(page.locator("#stage")).toHaveAttribute("data-rings", /^1[0-9]$/, {
    timeout: 6000,
  });
  expect(await pixel(page, 2, 590)).toEqual([0, 0, 0, 255]);
  // The green spectrometer: left edge of the circle at cx - (cy - 30).
  const greens = [];
  for (let x = 174; x <= 186; x++) greens.push((await pixel(page, x, 300))[1]!);
  // A 2px line drawn at 1/3 scale, so it is a dim green, as in the original.
  expect(Math.max(...greens)).toBeGreaterThan(50);
  expect(errors).toEqual([]);
});

test("serves song.txt in the original format", async ({ request }) => {
  const response = await request.get("song.txt");
  expect(response.ok()).toBe(true);
  const [tempo, length] = (await response.text()).split("\n");
  expect(Number(tempo)).toBeGreaterThan(0);
  expect(Number(length)).toBeGreaterThan(0);
});

test("holding a note key on the right note scores points", async ({ page }) => {
  // Every voice sings C, twice a second, so any ring that lands is a C.
  const events = Array.from({ length: 8 }, (_, i) => `${i}:60,72,48,36:la`).join("\n");
  await page.route("**/song.txt", (route) =>
    route.fulfill({ contentType: "text/plain", body: `120\n8\n${events}` }),
  );
  await page.goto("./");
  await page.keyboard.down("a");
  await expect
    .poll(() => page.locator("#stage").getAttribute("data-score"), { timeout: 10000 })
    .not.toBe("0");
  await page.keyboard.up("a");
});
