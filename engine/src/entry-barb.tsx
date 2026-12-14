import React from "react";
import { registerRoot, Composition } from "remotion";
import { BarbShort, BARB_FRAMES } from "./videos/barb/Barb";
const R: React.FC = () => <Composition id="BarbShort" component={BarbShort} durationInFrames={BARB_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
