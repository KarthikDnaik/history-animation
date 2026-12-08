import React from "react";
import { registerRoot, Composition } from "remotion";
import { PigeonShort, PIGEON_FRAMES } from "./videos/pigeon/Pigeon";
const R: React.FC = () => <Composition id="PigeonShort" component={PigeonShort} durationInFrames={PIGEON_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
