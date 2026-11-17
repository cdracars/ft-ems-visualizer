import { cpSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// The planner loads STLs and board images at runtime from string paths such as
// 'ems-files/ft-btt-octopus-mount.stl', so Vite never sees them as imports.
// Copy the folder into the build output so the deployed site can serve them.
function copyEmsFiles() {
  let outDir;
  return {
    name: 'copy-ems-files',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      cpSync(resolve(__dirname, 'ems-files'), resolve(outDir, 'ems-files'), { recursive: true });
    },
  };
}

export default defineConfig({
  plugins: [copyEmsFiles()],
});
