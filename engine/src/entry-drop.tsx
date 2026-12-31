import React from "react";
import { registerRoot, Composition } from "remotion";
import { ChristmasDrop, DROP_FRAMES } from "./videos/christmas-drop/ChristmasDrop";
const R: React.FC = () => <Composition id="ChristmasDrop" component={ChristmasDrop} durationInFrames={DROP_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
