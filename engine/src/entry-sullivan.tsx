import React from "react";
import { registerRoot, Composition } from "remotion";
import { SullivanShort, SULLIVAN_FRAMES } from "./videos/sullivan/Sullivan";
const R: React.FC = () => <Composition id="SullivanShort" component={SullivanShort} durationInFrames={SULLIVAN_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
