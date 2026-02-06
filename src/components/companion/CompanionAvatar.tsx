"use client";

type CompanionAvatarProps = {
  hunger: number;
  mood: number;
  weight: number;
  health: number;
  isDead: boolean;
};

/** 状態に応じた表情・体型を描画するSVGコンパニオン */
export default function CompanionAvatar({
  hunger,
  mood,
  weight,
  health,
  isDead,
}: CompanionAvatarProps) {
  // 体のサイズ（体重に応じて変化）
  const bodyWidth = 40 + (weight - 30) * 0.4;
  const bodyHeight = 50 + (weight - 30) * 0.2;

  // 顔色（健康度に応じて変化）
  const faceColor = isDead
    ? "#999"
    : health > 75
      ? "#FFD93D"
      : health > 50
        ? "#FFA94D"
        : health > 25
          ? "#FF8787"
          : "#FF6B6B";

  // 目の形（気分・状態に応じて変化）
  const getEyes = () => {
    if (isDead) {
      // ×目
      return (
        <>
          <line x1="72" y1="62" x2="82" y2="72" stroke="#333" strokeWidth="3" />
          <line x1="82" y1="62" x2="72" y2="72" stroke="#333" strokeWidth="3" />
          <line x1="118" y1="62" x2="128" y2="72" stroke="#333" strokeWidth="3" />
          <line x1="128" y1="62" x2="118" y2="72" stroke="#333" strokeWidth="3" />
        </>
      );
    }
    if (hunger > 80) {
      // 涙目
      return (
        <>
          <circle cx="77" cy="67" r="6" fill="#333" />
          <circle cx="123" cy="67" r="6" fill="#333" />
          <ellipse cx="77" cy="80" rx="3" ry="5" fill="#74C0FC" opacity="0.7" />
          <ellipse cx="123" cy="80" rx="3" ry="5" fill="#74C0FC" opacity="0.7" />
        </>
      );
    }
    if (mood > 80) {
      // キラキラ目
      return (
        <>
          <circle cx="77" cy="67" r="7" fill="#333" />
          <circle cx="123" cy="67" r="7" fill="#333" />
          <circle cx="74" cy="64" r="2.5" fill="#fff" />
          <circle cx="120" cy="64" r="2.5" fill="#fff" />
        </>
      );
    }
    if (mood < 30) {
      // 半目
      return (
        <>
          <line x1="70" y1="67" x2="84" y2="67" stroke="#333" strokeWidth="3" />
          <line x1="116" y1="67" x2="130" y2="67" stroke="#333" strokeWidth="3" />
        </>
      );
    }
    // 普通の目
    return (
      <>
        <circle cx="77" cy="67" r="5" fill="#333" />
        <circle cx="123" cy="67" r="5" fill="#333" />
      </>
    );
  };

  // 口の形（気分に応じて変化）
  const getMouth = () => {
    if (isDead) {
      return <line x1="88" y1="95" x2="112" y2="95" stroke="#333" strokeWidth="2" />;
    }
    if (mood > 70) {
      // 笑顔
      return (
        <path d="M85 90 Q100 110 115 90" fill="none" stroke="#333" strokeWidth="2.5" />
      );
    }
    if (mood > 40) {
      // 普通
      return <line x1="90" y1="95" x2="110" y2="95" stroke="#333" strokeWidth="2" />;
    }
    // 不機嫌
    return (
      <path d="M85 100 Q100 85 115 100" fill="none" stroke="#333" strokeWidth="2.5" />
    );
  };

  // 空腹時のお腹マーク
  const getHungerIndicator = () => {
    if (hunger > 60 && !isDead) {
      return (
        <text x="100" y={120 + bodyHeight / 2} textAnchor="middle" fontSize="16" fill="#FF6B6B">
          🍚
        </text>
      );
    }
    return null;
  };

  return (
    <svg width="200" height="220" viewBox="0 0 200 220" className="mx-auto">
      {/* 体 */}
      <ellipse
        cx="100"
        cy={120 + bodyHeight / 4}
        rx={bodyWidth / 2}
        ry={bodyHeight / 2}
        fill={faceColor}
        opacity="0.8"
      />

      {/* 頭 */}
      <circle cx="100" cy="75" r="45" fill={faceColor} />

      {/* 目 */}
      {getEyes()}

      {/* 口 */}
      {getMouth()}

      {/* ほっぺ（気分が良いとき） */}
      {mood > 60 && !isDead && (
        <>
          <circle cx="62" cy="82" r="8" fill="#FF9999" opacity="0.4" />
          <circle cx="138" cy="82" r="8" fill="#FF9999" opacity="0.4" />
        </>
      )}

      {/* 空腹インジケーター */}
      {getHungerIndicator()}

      {/* 死亡時のオーバーレイ */}
      {isDead && (
        <text x="100" y="180" textAnchor="middle" fontSize="14" fill="#666">
          R.I.P.
        </text>
      )}
    </svg>
  );
}
