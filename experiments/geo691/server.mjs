import { createServer } from "vite";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const photo = readFileSync("data/bk691.jpg");
if (
  createHash("sha256").update(photo).digest("hex") !==
  "e8bda7338a6d21f2cc67d4676640487e19db91babfc3682a60780f06e4dad7ca"
)
  throw Error("Check CC0 source in docs/ASSETS.md");
const server = await createServer({
  server: { host: "127.0.0.1", port: 5191, strictPort: true },
  plugins: [
    {
      name: "arena-research",
      enforce: "pre",
      transform(code, id) {
        if (!id.endsWith("/src/main.ts")) return;
        const inject = (a, b) => {
          if (!code.includes(a))
            throw Error("Integration anchor changed: " + a);
          code = code.replace(a, b);
        };
        inject(
          "async function start()",
          'import {experiment,within} from "/experiments/geo691/lab.ts"; async function start()',
        );
        inject(
          "const tour = flight(",
          "const lab=experiment(scene, camera, height, renderer, (a,b)=>{startPose=[a,b,-2.59];reset()});const tour = flight(",
        );
        inject(
          "        blocked,",
          "        (a,b)=>!within(a,b)||blocked(a,b),",
        );
        inject(
          "startPose = p;",
          "if(!within(p[0],p[1])){reset();return};startPose = p;",
        );
        inject(
          "renderer.render(scene, camera);",
          "lab(x,z,tour.mode);renderer.render(scene, camera);",
        );
        return code;
      },
    },
  ],
});
await server.listen();
console.log("http://127.0.0.1:5191/?bench&arena=street");
