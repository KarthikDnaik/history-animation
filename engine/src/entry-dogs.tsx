import React from "react";
import { registerRoot, Composition } from "remotion";
import { Dogs, DOGS_FRAMES } from "./videos/dogs/Dogs";
const R: React.FC = () => <Composition id="Dogs" component={Dogs} durationInFrames={DOGS_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
