import React from "react";
import { registerRoot, Composition } from "remotion";
import { AutunRatsShort, AUTUNRATS_FRAMES } from "./videos/autun/AutunRats";
const R: React.FC = () => <Composition id="AutunRatsShort" component={AutunRatsShort} durationInFrames={AUTUNRATS_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
