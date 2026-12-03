import React from "react";
import { registerRoot, Composition } from "remotion";
import { RabbitsShort, RABBITS_FRAMES } from "./videos/rabbits/Rabbits";
const R: React.FC = () => <Composition id="RabbitsShort" component={RabbitsShort} durationInFrames={RABBITS_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
