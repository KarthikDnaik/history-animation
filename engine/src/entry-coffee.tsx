import React from "react";
import { registerRoot, Composition } from "remotion";
import { CoffeeShort, COFFEE_FRAMES } from "./videos/coffee/Coffee";
const R: React.FC = () => <Composition id="CoffeeShort" component={CoffeeShort} durationInFrames={COFFEE_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
