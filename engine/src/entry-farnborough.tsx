import React from "react";
import { registerRoot, Composition } from "remotion";
import { FarnboroughShort, FARNBOROUGH_FRAMES } from "./videos/farnborough/Farnborough";
const R: React.FC = () => <Composition id="FarnboroughShort" component={FarnboroughShort} durationInFrames={FARNBOROUGH_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
