import { Composition } from "remotion";
import { EtikaAiVideo } from "./etika-ai/EtikaAiVideo";
import { FishingAnimation } from "./FishingAnimation";
import { OtisElevatorAnimation } from "./OtisElevatorAnimation";
import { PetirTerbang, PETIR_FRAMES } from "./videos/petir-terbang/PetirTerbang";
import { PcTutorialEdit, PC_EDIT_FRAMES } from "./videos/pc-edit/PcTutorialEdit";
import { AndroidTutorialEdit, ANDROID_EDIT_FRAMES } from "./videos/android-edit/AndroidTutorialEdit";
import { IosTutorialEdit, IOS_EDIT_FRAMES } from "./videos/ios-edit/IosTutorialEdit";

export const MyComposition = () => {
  return (
    <>
      <Composition
        id="IosTutorialEdit"
        component={IosTutorialEdit}
        durationInFrames={IOS_EDIT_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="AndroidTutorialEdit"
        component={AndroidTutorialEdit}
        durationInFrames={ANDROID_EDIT_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="PcTutorialEdit"
        component={PcTutorialEdit}
        durationInFrames={PC_EDIT_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="PetirTerbang"
        component={PetirTerbang}
        durationInFrames={PETIR_FRAMES}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="OtisElevator"
        component={OtisElevatorAnimation}
        durationInFrames={900}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="EtikaAiAlgoB4"
        component={EtikaAiVideo}
        durationInFrames={10230}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="EtikaAiSample30s"
        component={EtikaAiVideo}
        durationInFrames={908}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="FishingAnimation"
        component={FishingAnimation}
        durationInFrames={300}
        fps={30}
        width={1280}
        height={720}
      />
    </>
  );
};
