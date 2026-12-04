import React from "react";
import { registerRoot, Composition } from "remotion";
import { PicklesShort, PICKLES_FRAMES } from "./videos/pickles/Pickles";
const R: React.FC = () => <Composition id="PicklesShort" component={PicklesShort} durationInFrames={PICKLES_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
