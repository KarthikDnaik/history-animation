import React from "react";
import { registerRoot, Composition } from "remotion";
import { Bones, BONES_FRAMES } from "./videos/santa-bones/Bones";
const R: React.FC = () => <Composition id="Bones" component={Bones} durationInFrames={BONES_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
