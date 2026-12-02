import React from "react";
import { Composition } from "remotion";
import { Reel } from "./Reel";
import P from "./plan.json";

// One 9:16 composition. Its length comes from src/plan.json, which tools/plan.py writes from reel.json + voice/words.json.
export const Root: React.FC = () => (
  <Composition id="Reel" component={Reel} durationInFrames={Math.ceil((P as any).out * 30)} fps={30} width={1080} height={1920} />
);
