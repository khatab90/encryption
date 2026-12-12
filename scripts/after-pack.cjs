/**
 * electron-builder afterPack hook.
 * Embeds the application icon and version information into the Windows .exe
 * using resedit (pure JavaScript), so the build works on Windows and Linux alike.
 */
const fs = require("node:fs");
const path = require("node:path");
const ResEdit = require("resedit");

const LANG_EN_US = 1033;
const CODEPAGE_UNICODE = 1200;

exports.default = async function afterPack(context) {
  if (context.electronPlatformName !== "win32") return;

  const { productFilename, info } = context.packager.appInfo
    ? { productFilename: context.packager.appInfo.productFilename, info: context.packager.appInfo }
    : {};
  const exePath = path.join(context.appOutDir, `${productFilename}.exe`);
  const iconPath = path.join(context.packager.projectDir, "build", "icon.ico");

  const exe = ResEdit.NtExecutable.from(fs.readFileSync(exePath));
  const res = ResEdit.NtExecutableResource.from(exe);

  const iconFile = ResEdit.Data.IconFile.from(fs.readFileSync(iconPath));
  const existing = ResEdit.Resource.IconGroupEntry.fromEntries(res.entries);
  const groupId = existing.length > 0 ? existing[0].id : 1;
  const lang = existing.length > 0 ? existing[0].lang : LANG_EN_US;
  ResEdit.Resource.IconGroupEntry.replaceIconsForResource(
    res.entries,
    groupId,
    lang,
    iconFile.icons.map((item) => item.data),
  );

  const version = info.version.split(".").map((n) => parseInt(n, 10) || 0);
  while (version.length < 4) version.push(0);
  const [vi] = ResEdit.Resource.VersionInfo.fromEntries(res.entries);
  const versionInfo = vi ?? ResEdit.Resource.VersionInfo.createEmpty();
  versionInfo.setFileVersion(...version, LANG_EN_US);
  versionInfo.setProductVersion(...version, LANG_EN_US);
  versionInfo.setStringValues(
    { lang: LANG_EN_US, codepage: CODEPAGE_UNICODE },
    {
      FileDescription: info.productName,
      ProductName: info.productName,
      CompanyName: info.companyName || "Mustansiriyah University",
      LegalCopyright: info.copyright,
      OriginalFilename: `${productFilename}.exe`,
      InternalName: productFilename,
      FileVersion: info.version,
      ProductVersion: info.version,
    },
  );
  versionInfo.outputToResourceEntries(res.entries);

  res.outputResource(exe);
  fs.writeFileSync(exePath, Buffer.from(exe.generate()));
  console.log(`  • embedded icon and version info  file=${path.basename(exePath)}`);
};
