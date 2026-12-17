import React from "react";
import { registerRoot, Composition } from "remotion";
import { BillShort, BILL_FRAMES } from "./videos/bill/Bill";
const R: React.FC = () => <Composition id="BillShort" component={BillShort} durationInFrames={BILL_FRAMES} fps={30} width={1080} height={1920} />;
registerRoot(R);
