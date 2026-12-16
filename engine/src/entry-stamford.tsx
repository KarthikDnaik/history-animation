import React from "react";
import { registerRoot, Composition } from "remotion";
import { StamfordShort, STAMFORD_FRAMES } from "./videos/stamford/Stamford";
const R: React.FC = () => <Composition id="StamfordShort" component={StamfordShort} durationInFrames={STAMFORD_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
