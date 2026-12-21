import React from "react";
import { registerRoot, Composition } from "remotion";
import { DogTank, DT_FRAMES } from "./videos/dogtank/DogTank";
const R: React.FC = () => <Composition id="DogTank" component={DogTank} durationInFrames={DT_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
