import { useEffect, useState, type ReactNode } from 'react'
import { motion, useReducedMotion, useSpring } from 'motion/react'
import { cn } from '../lib/cn'

export function NumberTicker({
  value,
  suffix = '',
  className,
}: {
  value: number
  suffix?: string
  className?: string
}) {
  const prefersReduced = useReducedMotion()
  const spring = useSpring(value, { stiffness: 140, damping: 22, mass: 0.6 })
  const [display, setDisplay] = useState(value)

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(value)
      return
    }
    spring.set(value)
  }, [value, prefersReduced, spring])

  useEffect(() => {
    return spring.on('change', (latest) => {
      setDisplay(Math.round(latest))
    })
  }, [spring])

  return (
    <span className={cn('tabular-nums', className)}>
      {display}
      {suffix}
    </span>
  )
}

export function BlurFade({
  children,
  delay = 0,
  yOffset = 10,
  className,
}: {
  children: ReactNode
  delay?: number
  yOffset?: number
  className?: string
}) {
  const prefersReduced = useReducedMotion()

  if (prefersReduced) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.36, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function AnimatedCheck({ checked }: { checked: boolean }) {
  const prefersReduced = useReducedMotion()
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <motion.path
        d="M5 13l4 4L19 7"
        initial={false}
        animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
        transition={
          prefersReduced
            ? { duration: 0 }
            : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
        }
      />
    </svg>
  )
}

export function CircularProgress({
  percent,
  size = 76,
  strokeWidth = 7,
}: {
  percent: number
  size?: number
  strokeWidth?: number
}) {
  const prefersReduced = useReducedMotion()
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (Math.min(100, Math.max(0, percent)) / 100) * circumference

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      role="progressbar"
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="출근 준비율"
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={false}
          animate={{ strokeDashoffset: offset }}
          transition={
            prefersReduced
              ? { duration: 0 }
              : { type: 'spring', stiffness: 120, damping: 20 }
          }
        />
      </svg>
      <span className="absolute text-[17px] font-bold tracking-tight text-white tabular-nums">
        <NumberTicker value={percent} suffix="%" />
      </span>
    </div>
  )
}
