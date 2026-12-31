import React from "react";
import { registerRoot, Composition } from "remotion";
import { Ink } from "./videos/papago-escape/InkCaps";
import { TOTAL } from "./videos/papago-escape/story";
const R: React.FC = () => <Composition id="Ink" component={Ink} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />;
registerRoot(R);
