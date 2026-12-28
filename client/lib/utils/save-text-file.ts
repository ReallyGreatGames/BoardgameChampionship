import { Directory, File, Paths } from "expo-file-system";
import { Platform, Share } from "react-native";

export async function saveTextFile(
  name: string,
  content: string,
  mimeType: string,
): Promise<void> {
  if (Platform.OS === "web") {
    const url = URL.createObjectURL(new Blob([content], { type: `${mimeType};charset=utf-8` }));
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }

  if (Platform.OS === "ios") {
    const file = new File(Paths.cache, name);
    file.create({ overwrite: true });
    file.writeSync(content);
    await Share.share({ url: file.uri });
    return;
  }

  let directory: Directory;
  try {
    directory = await Directory.pickDirectoryAsync();
  } catch (e: any) {
    if (/cancel/i.test(`${e?.code} ${e?.message}`)) {
      return;
    }
    throw e;
  }
  directory.createFile(name, mimeType).writeSync(content);
}
