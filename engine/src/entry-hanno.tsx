import React from "react";
import { registerRoot, Composition } from "remotion";
import { HannoShort, HANNO_FRAMES } from "./videos/hanno/Hanno";
const R: React.FC = () => <Composition id="HannoShort" component={HannoShort} durationInFrames={HANNO_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
