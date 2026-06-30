import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages에 배포할 때 레포 이름을 base에 넣으세요
// 예: 레포 이름이 "mnnr-crew" 이면 base: '/mnnr-crew/'
// 커스텀 도메인 사용 시 base: '/' 로 변경
export default defineConfig({
  plugins: [react()],
  base: '/mnnr-crew/',
})
