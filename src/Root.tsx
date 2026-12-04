import React from "react";
import { Composition } from "remotion";
import { Recut } from "./Recut";
import { NewStart } from "./NewStart";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="NewStart" component={NewStart} durationInFrames={1609} fps={30} width={1080} height={1920} />
    <Composition id="Recut" component={Recut} durationInFrames={1544} fps={30} width={1080} height={1920} />
  </>
);
