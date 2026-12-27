import type { CSSProperties } from "react";
import {
  AbsoluteFill,
  Composition,
  Easing,
  Html5Audio,
  Img,
  Sequence,
  Still,
  interpolate,
  registerRoot,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { tones } from "./art";
import { storyboardSchema, type ReelProps } from "./storyboard";

const defaults: ReelProps = {
  board: {
    destination: "Rome",
    hook: "A slower evening in Rome",
    deal: "",
    heroPrompt: "",
    highlights: [
      {
        title: "Ask Smart Mode",
        subtitle: "Find quiet squares near the river.",
        imagePrompt: "A pastel minimalist poster of Rome",
      },
      {
        title: "Make it your trip",
        subtitle: "Keep the places that catch your eye.",
        imagePrompt: "A layered geometric city illustration",
      },
      {
        title: "Travel with support",
        subtitle: "Your concierge stays in touch.",
        imagePrompt: "A flat pastel waterfront at dusk",
      },
    ],
    cta: "Make Rome yours",
    palette: {
      background: "#afa4e5",
      surface: "#fff6e8",
      accent: "#e69793",
      secondary: "#ffd2c1",
      text: "#353459",
    },
  },
  art: [],
  palette: "lilac",
  brand: "syadiloh",
  website: "syadiloh.com",
};

const footer = "#fff6e8";
const sceneFrames = 90;
const fadeFrames = 8;
const centered: CSSProperties = {
  position: "absolute",
  textAlign: "center",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
};
const pill: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  borderRadius: 70,
  fontSize: 42,
  padding: "21px 44px",
  color: footer,
};

function FlightPath({ frame, color }: { frame: number; color: string }) {
  const t = Math.min(frame / 86, 1);
  return (
    <svg
      viewBox="0 0 1080 220"
      width="1080"
      height="220"
      style={{ position: "absolute", top: 620, left: 0, opacity: 0.78 }}
    >
      <path
        d="M65 168 Q485 -32 1015 117"
        fill="none"
        stroke="#fff6e8"
        strokeWidth="4"
        strokeDasharray="9 15"
      />
      <path
        transform={`translate(${65 + 950 * t} ${168 - 390 * t + 337 * t * t}) rotate(${-20 + 36 * t})`}
        fill={color}
        d="M-31-10H-24L-14-3H-3L-15-23H-8L15-4H24Q37 0 24 4H15L-8 23H-15L-3 3H-14L-24 10H-31L-25 0Z"
      />
    </svg>
  );
}

function Scene({
  board,
  art,
  palette,
  website,
  brand,
  step,
  still = false,
}: ReelProps & { step: number; still?: boolean }) {
  const frame = useCurrentFrame();
  const [sky, glow, , , , , ink] = tones[palette];
  const hero = step === 0;
  const outro = step === 4;
  const highlight = board.highlights[step - 1];
  const picture = still
    ? art[3] || art[0]
    : hero
      ? art[0]
      : outro
        ? art[2]
        : art[step - 1];
  const title = hero ? board.hook : outro ? "Book with us" : highlight.title;
  const subtitle = still
    ? "Plan your trip with Smart Mode"
    : hero
      ? board.hook.toLowerCase().includes(board.destination.toLowerCase())
        ? "Plan your trip with Smart Mode"
        : board.destination
      : outro
        ? "Your travel concierge stays in touch throughout your trip."
        : highlight.subtitle;
  const start = interpolate(frame, [0, 10], [0, 1], {
    extrapolateRight: "clamp",
  });
  const ease = {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  } as const;
  const fadeIn =
    step > 0 ? interpolate(frame, [0, fadeFrames], [1, 0], ease) : 0;
  const fadeOut =
    step < 4
      ? interpolate(
          frame,
          [sceneFrames - fadeFrames - 1, sceneFrames - 1],
          [0, 1],
          ease,
        )
      : 0;
  const wash = still ? 0 : Math.max(fadeIn, fadeOut);
  const artTop = still ? 382 : 648;
  const artBottom = still ? 184 : 0;
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${sky} 0%, ${glow} 75%, ${ink} 100%)`,
        color: ink,
        fontFamily: "Quicksand, sans-serif",
        fontWeight: 500,
      }}
    >
      {picture && (
        <div
          style={{
            position: "absolute",
            inset: `${artTop}px 0 ${artBottom}px`,
            overflow: "hidden",
            maskImage: "linear-gradient(to bottom, transparent, #000 19%)",
          }}
        >
          <Img
            src={picture}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "50% 55%",
              transform: still
                ? undefined
                : `scale(${1.012 + frame * 0.00055}) translateY(${Math.sin(frame / 34) * 3}px)`,
            }}
          />
        </div>
      )}
      {hero && !still && brand === "sthgilf" && (
        <FlightPath frame={frame} color={ink} />
      )}
      <header
        style={{
          ...centered,
          top: still ? 36 : 266,
          left: still ? 68 : 98,
          right: still ? 68 : 132,
          opacity: still ? 1 : 0.75 + 0.25 * start,
          transform: still ? undefined : `translateY(${(1 - start) * 10}px)`,
        }}
      >
        <div style={{ fontSize: still ? 40 : 39, letterSpacing: 1.6 }}>
          {brand}
        </div>
        <h1
          style={{
            margin: still ? "27px 0 12px" : "57px 0 17px",
            fontSize: title.length > 47 ? 75 : still ? 96 : 90,
            fontWeight: 500,
            lineHeight: 1.03,
            letterSpacing: "-.055em",
            textWrap: "balance",
          }}
        >
          {title}
        </h1>
        <p
          style={{
            margin: 0,
            maxWidth: still ? 880 : 795,
            fontSize: still ? 39 : 43,
            lineHeight: 1.2,
            textWrap: "balance",
          }}
        >
          {subtitle}
        </p>
        {hero && board.deal && (
          <span
            style={{
              ...pill,
              background: ink,
              fontSize: 27,
              padding: "8px 19px",
              marginTop: 13,
            }}
          >
            {board.deal}
          </span>
        )}
      </header>
      {still && (
        <footer
          style={{
            ...centered,
            left: 0,
            right: 0,
            bottom: 0,
            height: 184,
            background: footer,
            justifyContent: "center",
            gap: 6,
          }}
        >
          <span style={{ fontSize: 37 }}>
            Book with a concierge who stays in touch
          </span>
          <span style={{ fontSize: 44 }}>{website}</span>
        </footer>
      )}
      {outro && (
        <div style={{ ...centered, left: 103, right: 137, bottom: 351 }}>
          <span style={{ ...pill, background: ink }}>
            {board.cta.length <= 26 ? board.cta + " · " : "Plan at "}
            {website}
          </span>
        </div>
      )}
      {!!wash && (
        <AbsoluteFill style={{ background: "#fff1d8", opacity: wash }} />
      )}
    </AbsoluteFill>
  );
}

const Reel = (props: ReelProps) => (
  <>
    {props.music && (
      <Html5Audio
        src={staticFile("soundtrack.mp3")}
        loop
        volume={(frame) => 0.24 * Math.min(1, frame / 25, (449 - frame) / 40)}
      />
    )}
    {[0, 1, 2, 3, 4].map((step) => (
      <Sequence
        key={step}
        from={step * sceneFrames}
        durationInFrames={sceneFrames}
        premountFor={15}
        name={
          ["Hook", "Highlight 1", "Highlight 2", "Highlight 3", "CTA"][step]
        }
      >
        <Scene {...props} step={step} />
      </Sequence>
    ))}
  </>
);
const Promo = (props: ReelProps) => <Scene {...props} step={0} still />;

function Root() {
  return (
    <>
      <style>{`@font-face { font-family: Quicksand; src: url('${staticFile("quicksand.woff2")}') format('woff2'); font-weight: 500; }`}</style>
      <Composition
        id="SocialReel"
        component={Reel}
        defaultProps={defaults}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={450}
      />
      <Still
        id="SocialPromo"
        component={Promo}
        defaultProps={defaults}
        width={1080}
        height={1350}
      />
    </>
  );
}
storyboardSchema.parse(defaults.board);
registerRoot(Root);
