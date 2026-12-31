import React from "react";
import { registerRoot, Composition } from "remotion";
import { Papago, PAPAGO_FRAMES } from "./videos/papago-escape/Papago";
const R: React.FC = () => <Composition id="Papago" component={Papago} durationInFrames={PAPAGO_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
