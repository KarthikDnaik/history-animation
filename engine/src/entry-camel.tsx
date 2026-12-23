import React from "react";
import { registerRoot, Composition } from "remotion";
import { Camel, CAMEL_FRAMES } from "./videos/red-ghost-camel/Camel";
const R: React.FC = () => <Composition id="Camel" component={Camel} durationInFrames={CAMEL_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
