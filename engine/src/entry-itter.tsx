import React from "react";
import { registerRoot, Composition } from "remotion";
import { ItterShort, ITTER_FRAMES } from "./videos/itter/Itter";
const R: React.FC = () => <Composition id="ItterShort" component={ItterShort} durationInFrames={ITTER_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
