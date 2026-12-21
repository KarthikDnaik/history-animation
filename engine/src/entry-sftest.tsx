import React from "react";
import { registerRoot, Composition } from "remotion";
import { SfTest, SF_FRAMES } from "./videos/sftest/SfTest";
const R: React.FC = () => <Composition id="SfTest" component={SfTest} durationInFrames={SF_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
