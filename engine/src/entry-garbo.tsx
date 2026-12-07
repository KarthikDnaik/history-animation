import React from "react";
import { registerRoot, Composition } from "remotion";
import { GarboShort, GARBO_FRAMES } from "./videos/garbo/Garbo";
const R: React.FC = () => <Composition id="GarboShort" component={GarboShort} durationInFrames={GARBO_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
