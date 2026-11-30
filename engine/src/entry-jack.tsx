import React from "react";
import { registerRoot, Composition } from "remotion";
import { JackShort, JACK_FRAMES } from "./videos/jack/Jack";
const R: React.FC = () => <Composition id="JackShort" component={JackShort} durationInFrames={JACK_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
