import React from "react";
import { registerRoot, Composition } from "remotion";
import { TsavoShort, TSAVO_FRAMES } from "./videos/tsavo/Tsavo";
const R: React.FC = () => <Composition id="TsavoShort" component={TsavoShort} durationInFrames={TSAVO_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
