import React from "react";
import { registerRoot, Composition } from "remotion";
import { IncitatusShort, INCITATUS_FRAMES } from "./videos/incitatus/Incitatus";
const R: React.FC = () => <Composition id="IncitatusShort" component={IncitatusShort} durationInFrames={INCITATUS_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
