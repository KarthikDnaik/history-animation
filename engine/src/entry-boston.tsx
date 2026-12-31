import React from "react";
import { registerRoot, Composition } from "remotion";
import { BostonTree, TREE_FRAMES } from "./videos/boston-tree/BostonTree";
const R: React.FC = () => <Composition id="BostonTree" component={BostonTree} durationInFrames={TREE_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
