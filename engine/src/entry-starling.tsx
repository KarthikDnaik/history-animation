import React from "react";
import { registerRoot, Composition } from "remotion";
import { StarlingShort, STARLING_FRAMES } from "./videos/starling/Starling";
const R: React.FC = () => <Composition id="StarlingShort" component={StarlingShort} durationInFrames={STARLING_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
