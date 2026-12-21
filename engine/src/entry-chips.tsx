import React from "react";
import { registerRoot, Composition } from "remotion";
import { ChipsShort, CHIPS_FRAMES } from "./videos/chips/Chips";
const R: React.FC = () => <Composition id="ChipsShort" component={ChipsShort} durationInFrames={CHIPS_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
