import {
  AbsoluteFill,
  Composition,
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
} from "remotion";

// إعدادات الفيديو: فيديو طولي (Reel / TikTok) مدته 3 ثواني
export const MyComposition = () => {
  return (
    <Composition
      id="MyComp"
      component={MyComponent}
      durationInFrames={90} // 90 فريم ÷ 30 فريم في الثانية = 3 ثواني
      fps={30}
      width={1080}
      height={1920}
    />
  );
};

export const MyComponent: React.FC = () => {
  // رقم الفريم الحالي: كل حاجة في الفيديو بتتحرك بناءً عليه
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FFF4F7",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: "Helvetica, Arial, sans-serif",
      }}
    >
      {/* العنوان: بيكبر ويظهر في أول ثانية */}
      <Interactive.Div
        name="Title"
        style={{
          fontSize: 120,
          fontWeight: 800,
          color: "#2B1B24",
          opacity: interpolate(frame, [0, 20], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          scale: interpolate(frame, [0, 30], [0.6, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 200 }),
          }),
        }}
      >
        Cozmo Station
      </Interactive.Div>

      {/* السطر التاني: بيطلع من تحت بعد العنوان بنص ثانية */}
      <Interactive.Div
        name="Subtitle"
        style={{
          marginTop: 40,
          fontSize: 56,
          color: "#C2185B",
          opacity: interpolate(frame, [15, 35], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
          translate: interpolate(frame, [15, 35], ["0px 60px", "0px 0px"], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        K-Beauty & German Care
      </Interactive.Div>
    </AbsoluteFill>
  );
};
