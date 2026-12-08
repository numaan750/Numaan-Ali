import { GEO_FACES } from "@/lib/geometry";
import { cn } from "@/lib/utils";

/**
 * The brand object: a glass icosahedron with metallic edges, built from 20
 * CSS 3D faces (no WebGL). Used by the intro, the logo, the footer and the
 * fallbacks shown when WebGL is unavailable. Size it with `--geo-scale`.
 */
export default function GeoMark({ className, assemble = false, sweep = false, style }) {
  return (
    <div
      className={cn("geo", className)}
      data-assemble={assemble ? "true" : undefined}
      data-sweep={sweep ? "true" : undefined}
      style={style}
      aria-hidden="true"
    >
      <div className="geo-spin">
        <div className="geo-origin">
          {GEO_FACES.map((face, index) => (
            <div
              key={index}
              className="geo-face"
              style={{
                width: face.width,
                height: face.height,
                transform: face.transform,
                "--face-fill": face.fill,
                "--face-edge": face.stroke,
                "--i": index,
              }}
            >
              <div className="geo-face-inner">
                <div className="geo-fill" />
                <svg className="geo-edge" viewBox={`0 0 ${face.width} ${face.height}`} preserveAspectRatio="none">
                  <polygon points={`0,0 ${face.width},0 ${face.width / 2},${face.height}`} />
                </svg>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
