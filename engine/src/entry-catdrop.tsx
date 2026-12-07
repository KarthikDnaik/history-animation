import React from "react";
import { registerRoot, Composition } from "remotion";
import { CatDropShort, CATDROP_FRAMES } from "./videos/catdrop/CatDrop";
const R: React.FC = () => <Composition id="CatDropShort" component={CatDropShort} durationInFrames={CATDROP_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
