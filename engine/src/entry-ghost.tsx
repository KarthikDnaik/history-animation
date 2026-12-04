import React from "react";
import { registerRoot, Composition } from "remotion";
import { GhostShort, GHOST_FRAMES } from "./videos/ghost/Ghost";
const R: React.FC = () => <Composition id="GhostShort" component={GhostShort} durationInFrames={GHOST_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
