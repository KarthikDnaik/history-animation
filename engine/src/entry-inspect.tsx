import React from "react";
import { registerRoot, Composition } from "remotion";
import { Inspect } from "./videos/dogtank/Inspect";
const R: React.FC = () => <Composition id="Inspect" component={Inspect} durationInFrames={300} fps={30} width={400} height={400} />;
registerRoot(R);
