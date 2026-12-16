import { ImageResponse } from "next/og";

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
          background: "linear-gradient(145deg, #06130e 0%, #064e3b 55%, #10b981 100%)",
          borderRadius: "18px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Tbilisi Hills Silhouette */}
        <div
          style={{
            position: "absolute",
            bottom: "-10px",
            left: "-6px",
            width: "46px",
            height: "30px",
            borderRadius: "9999px",
            backgroundColor: "rgba(52, 211, 153, 0.35)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-12px",
            right: "-6px",
            width: "44px",
            height: "26px",
            borderRadius: "9999px",
            backgroundColor: "rgba(167, 243, 208, 0.45)",
          }}
        />

        {/* Clean Leaf / Drop Core */}
        <div
          style={{
            width: "22px",
            height: "22px",
            borderTopLeftRadius: "16px",
            borderBottomRightRadius: "16px",
            borderTopRightRadius: "4px",
            borderBottomLeftRadius: "4px",
            backgroundColor: "#ecfdf5",
            boxShadow: "0 2px 10px rgba(0,0,0,0.25)",
          }}
        />
      </div>
    ),
    {
      ...size,
    }
  );
}