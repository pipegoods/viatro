import { ImageResponse } from "next/og";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#FF8A7A",
        borderRadius: 112,
      }}
    >
      <div
        style={{
          fontSize: 280,
          fontWeight: 700,
          color: "#3A1F1B",
          fontFamily: "system-ui, sans-serif",
          lineHeight: 1,
          marginTop: -16,
        }}
      >
        V
      </div>
    </div>,
    { ...size }
  );
}
