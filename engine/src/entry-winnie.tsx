import React from "react";
import { registerRoot, Composition } from "remotion";
import { Winnie, WINNIE_FRAMES } from "./videos/winnipeg-bear/Winnie";
const R: React.FC = () => <Composition id="Winnie" component={Winnie} durationInFrames={WINNIE_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
