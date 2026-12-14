import React from "react";
import { registerRoot, Composition } from "remotion";
import { TruceShort, TRUCE_FRAMES } from "./videos/christmas-truce/Truce";
const R: React.FC = () => <Composition id="TruceShort" component={TruceShort} durationInFrames={TRUCE_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
