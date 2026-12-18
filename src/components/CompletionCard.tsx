import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import { ResponsiveModal } from './ResponsiveModal'

export function CompletionCard({ name, count, excluded, close }: {
  name: string; count: number; excluded: number; close: () => void
}) {
  const [url, setUrl] = useState('')
  const [error, setError] = useState(false)
  const title = name + ' 첫 출근 체크리스트'
  useEffect(() => {
    let stopped = false
    const image = new Image()
    image.src = import.meta.env.BASE_URL + 'first-day.webp'
    async function draw() {
      await Promise.all([image.decode(), document.fonts.ready])
      if (stopped) return
      const canvas = document.createElement('canvas')
      canvas.width = 1080
      canvas.height = 1350
      const ctx = canvas.getContext('2d')!
      ctx.fillStyle = '#fffaf0'
      ctx.fillRect(0,0,1080,1350)
      ctx.drawImage(image,0,0,1080,720)
      ctx.textAlign = 'center'
      const line = (value:string, y:number, size:number, color:string) => {
        ctx.fillStyle = color
        ctx.font = 'bold '+size+'px "Pretendard GOV Variable", "Apple SD Gothic Neo", sans-serif'
        ctx.fillText(value,540,y,970)
      }
      line('D A P A   S T A R T',815,36,'#2262bc')
      line(name,930,72,'#172e51')
      line('첫 출근 체크리스트 완료!',1020,76,'#172e51')
      line('대상 '+count+'건 모두 완료'+(excluded?'  ·  제외 '+excluded+'건':''),1110,42,'#2262bc')
      ctx.fillStyle='#efc369'
      ctx.fillRect(480,1160,120,5)
      line('방사청에서의 행복한 생활을 응원합니다!',1260,49,'#374b66')
      setUrl(canvas.toDataURL('image/png'))
    }
    draw().catch(()=>{if(!stopped)setError(true)})
    return ()=>{stopped=true}
  },[name,count,excluded])
  return <ResponsiveModal open onClose={close} title="첫 출근 완료 인증" subtitle="직접 체크한 내용을 담은 기념 카드예요.">
    {url ? <>
      <img className="mx-auto max-h-[54dvh] rounded-2xl" src={url} alt={title+' 완료! 방사청에서의 행복한 생활을 응원합니다!'}/>
      <a download="DAPA-START.png" href={url} className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-brand-600 p-3 font-bold text-white"><Download size={18}/>인증 이미지 저장</a>
    </> : <p role="status">{error?'카드를 만들지 못했어요. 네트워크를 확인한 뒤 다시 열어 주세요.':'축하 카드를 만들고 있어요…'}</p>}
  </ResponsiveModal>
}
