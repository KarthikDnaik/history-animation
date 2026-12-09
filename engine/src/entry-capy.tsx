import React from "react";
import { registerRoot, Composition } from "remotion";
import { CapyShort, CAPY_FRAMES } from "./videos/capy/Capy";
const R: React.FC = () => <Composition id="CapyShort" component={CapyShort} durationInFrames={CAPY_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
