import React from "react";
import { registerRoot, Composition } from "remotion";
import { Santa, SANTA_FRAMES } from "./videos/norad-santa/Santa";
const R: React.FC = () => <Composition id="Santa" component={Santa} durationInFrames={SANTA_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
