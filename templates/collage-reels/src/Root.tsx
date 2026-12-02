import React from "react";
import { Composition } from "remotion";
import { Reel } from "./Reel";
import P from "./plan.json";

// One composition. Its length comes from src/plan.json, which tools/plan.py writes from reel.json + voice/words.json.
// "size" in reel.json sets the frame: [1080, 1920] (9:16, the default) or [1920, 1080] (16:9).
const [W, H] = ((P as any).size ?? [1080, 1920]) as number[];
export const Root: React.FC = () => (
  <Composition id="Reel" component={Reel} durationInFrames={Math.ceil((P as any).out * 30)} fps={30} width={W} height={H} />
);
