import { continueRender, delayRender, staticFile } from "remotion";

let fontsLoaded = false;

export const ensureB4Fonts = (): void => {
  if (fontsLoaded || typeof document === "undefined") {
    return;
  }
  fontsLoaded = true;
  const handle = delayRender("Loading B4 fonts (Anton, Nunito, Caveat)");

  const specs = [
    { family: "B4Anton", file: "fonts/Anton.ttf", weight: "400" },
    { family: "B4Nunito", file: "fonts/Nunito.ttf", weight: "800" },
    { family: "B4Caveat", file: "fonts/Caveat.ttf", weight: "700" },
  ];

  Promise.all(
    specs.map(async (s) => {
      const face = new FontFace(s.family, `url(${staticFile(s.file)})`, {
        weight: s.weight,
        style: "normal",
      });
      const loaded = await face.load();
      document.fonts.add(loaded);
    })
  )
    .then(() => {
      continueRender(handle);
    })
    .catch((err) => {
      console.error("Failed loading B4 font:", err);
      continueRender(handle);
    });
};
