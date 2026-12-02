import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const keystorePath = process.argv[2];
const required = ['ANDROID_KEYSTORE_PASSWORD', 'ANDROID_KEY_ALIAS', 'ANDROID_KEY_PASSWORD'];
for (const name of required) {
  if (!process.env[name]) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
}
if (!keystorePath || !fs.existsSync(keystorePath)) {
  throw new Error('Android upload keystore file was not created.');
}

const variablesPath = path.join(root, 'android/variables.gradle');
if (fs.existsSync(variablesPath)) {
  let variables = fs.readFileSync(variablesPath, 'utf8');
  variables = variables
    .replace(/compileSdkVersion\s*=\s*\d+/, 'compileSdkVersion = 36')
    .replace(/targetSdkVersion\s*=\s*\d+/, 'targetSdkVersion = 36')
    .replace(/minSdkVersion\s*=\s*\d+/, 'minSdkVersion = 24');
  fs.writeFileSync(variablesPath, variables);
}

const appGradlePath = path.join(root, 'android/app/build.gradle');
if (!fs.existsSync(appGradlePath)) {
  throw new Error('Capacitor Android app/build.gradle was not generated.');
}
let gradle = fs.readFileSync(appGradlePath, 'utf8');
if (!gradle.includes('signingConfigs')) {
  const signing = `
    signingConfigs {
        release {
            storeFile file(System.getenv('ANDROID_KEYSTORE_PATH'))
            storePassword System.getenv('ANDROID_KEYSTORE_PASSWORD')
            keyAlias System.getenv('ANDROID_KEY_ALIAS')
            keyPassword System.getenv('ANDROID_KEY_PASSWORD')
        }
    }

`;
  gradle = gradle.replace(/\s*buildTypes\s*\{/, `\n${signing}    buildTypes {`);
}
gradle = gradle.replace(/(buildTypes\s*\{\s*release\s*\{)/, '$1\n            signingConfig signingConfigs.release');
fs.writeFileSync(appGradlePath, gradle);
console.log('Android release configured: minSdk 24, compileSdk/targetSdk 36, secret-backed signing.');
