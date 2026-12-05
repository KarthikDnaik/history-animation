import React from "react";
import { registerRoot, Composition } from "remotion";
import { GustavShort, GUSTAV_FRAMES } from "./videos/gustav/Gustav";
const R: React.FC = () => <Composition id="GustavShort" component={GustavShort} durationInFrames={GUSTAV_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
