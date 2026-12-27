import React from "react";
import { registerRoot, Composition } from "remotion";
import { Robbery, ROBBERY_FRAMES } from "./videos/santa-robbery/Robbery";
const R: React.FC = () => <Composition id="Robbery" component={Robbery} durationInFrames={ROBBERY_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
