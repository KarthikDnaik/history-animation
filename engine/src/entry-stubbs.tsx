import React from "react";
import { registerRoot, Composition } from "remotion";
import { StubbsShort, STUBBS_FRAMES } from "./videos/stubbs/Stubbs";
const R: React.FC = () => <Composition id="StubbsShort" component={StubbsShort} durationInFrames={STUBBS_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
