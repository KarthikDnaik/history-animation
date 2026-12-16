import React from "react";
import { registerRoot, Composition } from "remotion";
import { KoepenickShort, KOEPENICK_FRAMES } from "./videos/koepenick/Koepenick";
const R: React.FC = () => <Composition id="KoepenickShort" component={KoepenickShort} durationInFrames={KOEPENICK_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
