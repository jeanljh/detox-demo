const isCI = process.env.CI === 'true';
const mockServerPort = Number(process.env.MOCK_SERVER_PORT || 3001);
const gradlew = process.platform === 'win32' ? '.\\gradlew.bat' : './gradlew';
const androidArch = process.arch === 'arm64' ? 'arm64-v8a' : 'x86_64';

const androidBuild = (variant, task) =>
  `cd android && ${gradlew} ` +
  `assemble${variant} assemble${variant}AndroidTest ` +
  `-DtestBuildType=${task} -PreactNativeArchitectures=${androidArch}`;

const iosBuild = configuration =>
  'xcodebuild -workspace ios/ShopLite.xcworkspace -scheme ShopLite ' +
  `-configuration ${configuration} -sdk iphonesimulator -derivedDataPath ios/build ` +
  '-quiet COMPILER_INDEX_STORE_ENABLE=NO';

/** @type {Detox.DetoxConfig} */
module.exports = {
  testRunner: {
    args: {
      $0: 'jest',
      config: 'e2e/jest.config.js',
    },
    retries: isCI ? 2 : 0,
    jest: {
      setupTimeout: 240000,
    },
  },
  logger: {
    level: process.env.DETOX_LOGLEVEL || (isCI ? 'debug' : 'info'),
  },
  behavior: {
    init: { exposeGlobals: false },
    launchApp: 'auto',
  },
  session: {
    debugSynchronization: 10000,
  },
  artifacts: {
    rootDir: 'artifacts',
    plugins: {
      log: isCI ? 'failing' : 'none',
      screenshot: {
        shouldTakeAutomaticSnapshots: true,
        keepOnlyFailedTestsArtifacts: true,
        takeWhen: { testStart: false, testDone: true },
      },
      video: isCI ? 'failing' : 'none',
      uiHierarchy: 'enabled',
    },
  },
  apps: {
    'ios.debug': {
      type: 'ios.app',
      binaryPath: 'ios/build/Build/Products/Debug-iphonesimulator/ShopLite.app',
      build: iosBuild('Debug'),
    },
    'ios.release': {
      type: 'ios.app',
      binaryPath: 'ios/build/Build/Products/Release-iphonesimulator/ShopLite.app',
      build: iosBuild('Release'),
    },
    'android.debug': {
      type: 'android.apk',
      binaryPath: 'android/app/build/outputs/apk/debug/app-debug.apk',
      testBinaryPath: 'android/app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk',
      build: androidBuild('Debug', 'debug'),
      reversePorts: [8081, mockServerPort],
    },
    'android.release': {
      type: 'android.apk',
      binaryPath: 'android/app/build/outputs/apk/release/app-release.apk',
      testBinaryPath: 'android/app/build/outputs/apk/androidTest/release/app-release-androidTest.apk',
      build: androidBuild('Release', 'release'),
      reversePorts: [mockServerPort],
    },
  },
  devices: {
    simulator: {
      type: 'ios.simulator',
      device: { type: process.env.DETOX_IOS_DEVICE || 'iPhone 16' },
    },
    emulator: {
      type: 'android.emulator',
      device: { avdName: process.env.DETOX_AVD_NAME || 'ShopLite_E2E' },
      headless: isCI,
      bootArgs: isCI ? '-no-snapshot-save -no-audio -no-boot-anim' : undefined,
      gpuMode: isCI ? 'swiftshader_indirect' : undefined,
    },
    attached: {
      type: 'android.attached',
      device: { adbName: process.env.DETOX_ADB_NAME || '.*' },
    },
  },
  configurations: {
    'ios.sim.debug': { device: 'simulator', app: 'ios.debug' },
    'ios.sim.release': { device: 'simulator', app: 'ios.release' },
    'android.emu.debug': { device: 'emulator', app: 'android.debug' },
    'android.emu.release': { device: 'emulator', app: 'android.release' },
    'android.att.release': { device: 'attached', app: 'android.release' },
  },
};
