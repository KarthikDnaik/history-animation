import React from "react";
import { registerRoot, Composition } from "remotion";
import { ByronShort, BYRON_FRAMES } from "./videos/byron/Byron";
const R: React.FC = () => <Composition id="ByronShort" component={ByronShort} durationInFrames={BYRON_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
