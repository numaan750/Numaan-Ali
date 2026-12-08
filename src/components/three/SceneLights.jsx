"use client";

/** Key + coloured rim lights shared by every composition. */
export default function SceneLights({ palette }) {
  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight position={[4, 6, 7]} intensity={1.7} color={palette.fg} />
      <pointLight position={[-6, 2, 4]} intensity={34} decay={2} color={palette.accent} />
      <pointLight position={[6, -2.5, 3]} intensity={26} decay={2} color={palette.accent2} />
    </>
  );
}
