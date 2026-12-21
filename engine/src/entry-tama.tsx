import React from "react";
import { registerRoot, Composition } from "remotion";
import { TamaShort, TAMA_FRAMES } from "./videos/tama/Tama";
const R: React.FC = () => <Composition id="TamaShort" component={TamaShort} durationInFrames={TAMA_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
