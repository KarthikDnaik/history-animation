import React from "react";
import { registerRoot, Composition } from "remotion";
import { ChampionsShort, CHAMPIONS_FRAMES } from "./videos/champions/Champions";
const R: React.FC = () => <Composition id="ChampionsShort" component={ChampionsShort} durationInFrames={CHAMPIONS_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
