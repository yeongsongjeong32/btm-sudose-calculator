import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '층별 수도요금 계산기 | BTM',
  description: '8층 건물의 층별 수도 사용량으로 수도요금을 간편하게 나눠 계산합니다.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ko"><body>{children}</body></html>;
}
