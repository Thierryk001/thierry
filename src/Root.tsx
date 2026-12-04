import React from "react";
import { Composition } from "remotion";
import { Recut } from "./Recut";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Recut" component={Recut} durationInFrames={1540} fps={30} width={1080} height={1920} />
  </>
);
