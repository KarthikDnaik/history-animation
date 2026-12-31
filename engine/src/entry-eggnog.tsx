import React from "react";
import { registerRoot, Composition } from "remotion";
import { EggnogRiot, EGGNOG_FRAMES } from "./videos/eggnog-riot/EggnogRiot";
const R: React.FC = () => <Composition id="EggnogRiot" component={EggnogRiot} durationInFrames={EGGNOG_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
