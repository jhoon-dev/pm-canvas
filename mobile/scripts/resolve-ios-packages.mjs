import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { setTimeout } from 'node:timers/promises';

const [derivedData] = process.argv.slice(2);
if (process.argv.length !== 3 || !derivedData)
  throw Error('Pass the iOS DerivedData directory to resolve package dependencies.');

const args = [
  '-resolvePackageDependencies',
  '-onlyUsePackageVersionsFromResolvedFile',
  '-project',
  'ios/App/App.xcodeproj',
  '-scheme',
  'App',
  '-clonedSourcePackagesDirPath',
  path.join(derivedData, 'SourcePackages'),
];
const retryDelays = [8000, 24000];
const capacitorDownloadFailed =
  /failed downloading 'https:\/\/github\.com\/ionic-team\/capacitor-swift-pm\/releases\/download\/[^']+'[^\r\n]*badResponseStatusCode\(618\)/;

for (let attempt = 0; ; attempt++) {
  const result = spawnSync('xcodebuild', args, {
    cwd: new URL('../', import.meta.url),
    encoding: 'utf8',
    maxBuffer: 8 * 1024 * 1024,
  });
  process.stdout.write(result.stdout ?? '');
  process.stderr.write(result.stderr ?? '');
  if (result.error) throw result.error;
  if (result.status === 0) break;

  const delay = retryDelays[attempt];
  if (!delay || !capacitorDownloadFailed.test(`${result.stdout}\n${result.stderr}`)) {
    process.exitCode = result.status ?? 1;
    break;
  }
  console.warn(`Capacitor binary download returned HTTP 618. Retrying in ${delay / 1000} seconds.`);
  await setTimeout(delay);
}
