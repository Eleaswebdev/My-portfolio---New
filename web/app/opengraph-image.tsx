import { ImageResponse } from 'next/og';

export const alt = 'Eleas Kanchon, product engineer';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  const slabs = ['#1f8a84', '#d3ebe3', '#ffb627', '#ff5c39'];
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#0b2c30', color: '#fff', padding: 72 }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 660 }}>
          <div style={{ fontSize: 34 }}>Eleas Kanchon, product engineer</div>
          <div style={{ fontSize: 68, lineHeight: 1.1 }}>I build web products, from business problem to production.</div>
        </div>
        <svg width="400" height="486" viewBox="0 0 400 486">
          {slabs.map((fill, i) => {
            const y = 380 - i * 92;
            return <path key={fill} d={`M200 ${y - 95} 385 ${y} 200 ${y + 95} 15 ${y}Z`} fill={fill} />;
          })}
        </svg>
      </div>
    ),
    size,
  );
}
