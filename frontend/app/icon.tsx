import { ImageResponse } from "next/og";

export const runtime = "edge";

export const size = {
  width: 64,
  height: 64,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #0f172a 0%, #1d4ed8 65%, #0ea5e9 100%)",
          borderRadius: "18px",
          border: "2px solid rgba(255, 255, 255, 0.2)",
          position: "relative",
        }}
      >
        {/* Subtle inner glow */}
        <div
          style={{
            position: "absolute",
            top: "6px",
            right: "6px",
            width: "10px",
            height: "10px",
            borderRadius: "9999px",
            backgroundColor: "#34d399",
            boxShadow: "0 0 8px #34d399",
          }}
        />

        {/* Clean Georgian Monogram */}
        <span
          style={{
            color: "#ffffff",
            fontSize: "28px",
            fontWeight: 800,
            letterSpacing: "-1px",
            lineHeight: 1,
          }}
        >
          თბ
        </span>
      </div>
    ),
    {
      ...size,
    }
  );
}