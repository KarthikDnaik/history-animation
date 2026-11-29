import React from "react";
import { registerRoot, Composition } from "remotion";
import { TirpitzShort, TIRPITZ_FRAMES } from "./videos/tirpitz/Tirpitz";
const R: React.FC = () => <Composition id="TirpitzShort" component={TirpitzShort} durationInFrames={TIRPITZ_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
