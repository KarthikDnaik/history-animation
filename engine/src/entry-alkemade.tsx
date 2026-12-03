import React from "react";
import { registerRoot, Composition } from "remotion";
import { AlkemadeShort, ALKEMADE_FRAMES } from "./videos/alkemade/Alkemade";
const R: React.FC = () => <Composition id="AlkemadeShort" component={AlkemadeShort} durationInFrames={ALKEMADE_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
