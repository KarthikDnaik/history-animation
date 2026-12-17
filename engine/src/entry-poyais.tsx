import React from "react";
import { registerRoot, Composition } from "remotion";
import { PoyaisShort, POYAIS_FRAMES } from "./videos/poyais/Poyais";
const R: React.FC = () => <Composition id="PoyaisShort" component={PoyaisShort} durationInFrames={POYAIS_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
