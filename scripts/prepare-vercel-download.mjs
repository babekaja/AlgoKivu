import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';

const release = 'https://github.com/babekaja/AlgoKivu/releases/latest/download/';
const directory = new URL('../apps/web/dist/client/download/', import.meta.url);
const apkName = 'AlgoKivu.apk';
const checksumName = `${apkName}.sha256`;

const [apkResponse, checksumResponse] = await Promise.all(
  [apkName, checksumName].map((name) =>
    fetch(new URL(name, release), { signal: AbortSignal.timeout(240_000) }),
  ),
);

if (!apkResponse.ok || !checksumResponse.ok) {
  throw new Error(
    `Android release download failed (${apkResponse.status}, ${checksumResponse.status})`,
  );
}

const apk = Buffer.from(await apkResponse.arrayBuffer());
const checksum = (await checksumResponse.text()).trim().split(/\s+/)[0];
const actual = createHash('sha256').update(apk).digest('hex');

if (actual !== checksum) {
  throw new Error('Android APK SHA-256 verification failed');
}

await mkdir(directory, { recursive: true });
await writeFile(new URL(apkName, directory), apk);
await writeFile(new URL(checksumName, directory), `${actual}  ${apkName}\n`);
console.log(`Prepared verified Android APK (${apk.length} bytes) for Vercel`);
