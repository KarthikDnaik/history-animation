import React from "react";
import { registerRoot, Composition } from "remotion";
import { Stubbs, STUBBS_FRAMES } from "./videos/stubbs/Stubbs";
const R: React.FC = () => <Composition id="Stubbs" component={Stubbs} durationInFrames={STUBBS_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
