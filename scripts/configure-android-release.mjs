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

const manifestPath = path.join(root, 'android/app/src/main/AndroidManifest.xml');
if (!fs.existsSync(manifestPath)) {
  throw new Error('AndroidManifest.xml was not generated.');
}
let manifest = fs.readFileSync(manifestPath, 'utf8');
manifest = manifest
  .replace(/android:allowBackup="[^"]*"/, 'android:allowBackup="false"')
  .replace(/android:usesCleartextTraffic="[^"]*"/, 'android:usesCleartextTraffic="false"')
  .replace(/android:networkSecurityConfig="[^"]*"/, 'android:networkSecurityConfig="@xml/network_security_config"');
if (!manifest.includes('android:allowBackup=')) {
  manifest = manifest.replace(/<application\\b/, '<application android:allowBackup="false"');
}
if (!manifest.includes('android:usesCleartextTraffic=')) {
  manifest = manifest.replace(/<application\\b/, '<application android:usesCleartextTraffic="false"');
}
if (!manifest.includes('android:networkSecurityConfig=')) {
  manifest = manifest.replace(/<application\\b/, '<application android:networkSecurityConfig="@xml/network_security_config"');
}
fs.writeFileSync(manifestPath, manifest);

const networkConfigPath = path.join(root, 'android/app/src/main/res/xml/network_security_config.xml');
fs.mkdirSync(path.dirname(networkConfigPath), { recursive: true });
fs.writeFileSync(networkConfigPath, `<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <base-config cleartextTrafficPermitted="false" />
</network-security-config>
`);

console.log('Android release configured: minSdk 24, compileSdk/targetSdk 36, backup disabled, HTTPS-only traffic, secret-backed signing.');
