import React from "react";
import { registerRoot, Composition } from "remotion";
import { Reindeer, REINDEER_FRAMES } from "./videos/reindeer-submarine/Reindeer";
const R: React.FC = () => <Composition id="Reindeer" component={Reindeer} durationInFrames={REINDEER_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
