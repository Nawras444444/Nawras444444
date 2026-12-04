import { getStaticFiles } from "@remotion/studio";
import { Img, staticFile } from "remotion";
import { C, TAJAWAL } from "../theme";

// True when `path` (relative to public/) exists. Lets the preview run before all assets are added.
export const hasStatic = (path: string) => getStaticFiles().some((file) => file.name === path);

export const SafeAssetImage: React.FC<{
  src: string;
  fit?: "contain" | "cover";
  style?: React.CSSProperties;
}> = ({ src, fit = "contain", style }) => {
  if (hasStatic(src)) {
    return <Img src={staticFile(src)} style={{ objectFit: fit, display: "block", ...style }} />;
  }
  return (
    <div
      style={{
        minWidth: 260,
        minHeight: 200,
        ...style,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        border: `5px dashed ${C.ink}`,
        background: `repeating-linear-gradient(45deg, #FFF7E6 0 22px, #FBE7BD 22px 44px)`,
        fontFamily: TAJAWAL,
        fontWeight: 700,
        color: C.ink,
        textAlign: "center",
        boxSizing: "border-box",
        padding: 16,
      }}
    >
      <div style={{ fontSize: 34, color: C.red }}>صورة غير موجودة</div>
      <div style={{ fontSize: 26, direction: "ltr" }}>public/{src}</div>
    </div>
  );
};
