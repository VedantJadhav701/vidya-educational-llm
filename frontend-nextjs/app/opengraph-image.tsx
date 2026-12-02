import { ImageResponse } from 'next/og';

export const alt = 'Vidya — an open-source AI tutor for India, in your language';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          background:
            'radial-gradient(60% 70% at 50% -10%, rgba(238,106,31,0.55), rgba(238,106,31,0) 70%), radial-gradient(45% 60% at 0% 0%, rgba(110,112,235,0.35), rgba(110,112,235,0) 70%), radial-gradient(45% 60% at 100% 0%, rgba(110,112,235,0.3), rgba(110,112,235,0) 70%), #fbfaf7',
          color: '#14152b',
          fontFamily: 'serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 18,
              background: '#17183a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div style={{ width: 22, height: 30, background: '#ee6a1f', borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%' }} />
          </div>
          <div style={{ fontSize: 48, letterSpacing: -1 }}>vidya</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 88, lineHeight: 1.02, letterSpacing: -2 }}>Learning that speaks</div>
          <div style={{ fontSize: 88, lineHeight: 1.02, letterSpacing: -2, color: '#b4470b', fontStyle: 'italic' }}>
            your language
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 28, color: '#3a3c55', fontFamily: 'sans-serif' }}>
          <div>Open-source NCERT tutor · 11 Indian languages</div>
          <div>vidya-edu.vercel.app</div>
        </div>
      </div>
    ),
    size
  );
}
