import React from "react";
import { registerRoot, Composition } from "remotion";
import { SimpsonDonkey, DONKEY_FRAMES } from "./videos/simpson-donkey/SimpsonDonkey";
const R: React.FC = () => <Composition id="SimpsonDonkey" component={SimpsonDonkey} durationInFrames={DONKEY_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
