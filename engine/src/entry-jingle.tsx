import React from "react";
import { registerRoot, Composition } from "remotion";
import { Jingle, JINGLE_FRAMES } from "./videos/jingle-bells-space/Jingle";
const R: React.FC = () => <Composition id="Jingle" component={Jingle} durationInFrames={JINGLE_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
