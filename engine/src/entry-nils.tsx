import React from "react";
import { registerRoot, Composition } from "remotion";
import { NilsShort, NILS_FRAMES } from "./videos/nils/Nils";
const R: React.FC = () => <Composition id="NilsShort" component={NilsShort} durationInFrames={NILS_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
