'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Expand, Home, Minimize, Minus, Plus, Tag } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { LaminaImagem } from '@/lib/types'

type ViewerImage = Pick<LaminaImagem, 'url' | 'legenda' | 'aumento' | 'com_marcacao'>

const MAGNIFICATIONS = [
  { label: '4x', scale: 1 },
  { label: '10x', scale: 2 },
  { label: '40x', scale: 3.5 },
  { label: '100x', scale: 6 },
]
const MIN_SCALE = 1
const MAX_SCALE = 8

type Props = {
  titulo: string
  principal: ViewerImage
  complementares: ViewerImage[]
}

export function SlideViewer({ titulo, principal, complementares }: Props) {
  const images = [principal, ...complementares]
  const markedIndex = images.findIndex((img) => img.com_marcacao)
  const unmarkedIndex = images.findIndex((img) => !img.com_marcacao)
  const canToggleMarks = markedIndex !== -1 && unmarkedIndex !== -1

  const [activeIndex, setActiveIndex] = useState(0)
  const [scale, setScale] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const fullscreenRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const dragStart = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null)

  const active = images[activeIndex]

  const clampOffset = useCallback((x: number, y: number, s: number) => {
    const el = containerRef.current
    if (!el) return { x, y }
    const maxX = ((s - 1) * el.clientWidth) / 2
    const maxY = ((s - 1) * el.clientHeight) / 2
    return { x: Math.max(-maxX, Math.min(maxX, x)), y: Math.max(-maxY, Math.min(maxY, y)) }
  }, [])

  const applyScale = useCallback(
    (next: number) => {
      const s = Math.max(MIN_SCALE, Math.min(MAX_SCALE, next))
      setScale(s)
      setOffset((o) => clampOffset((o.x * s) / scale, (o.y * s) / scale, s))
    },
    [clampOffset, scale],
  )

  const reset = useCallback(() => {
    setScale(1)
    setOffset({ x: 0, y: 0 })
  }, [])

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement))
      reset()
    }
    document.addEventListener('fullscreenchange', onFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange)
  }, [reset])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      applyScale(scale * (event.deltaY < 0 ? 1.15 : 1 / 1.15))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [applyScale, scale])

  const onPointerDown = (event: React.PointerEvent) => {
    if (scale <= 1) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragStart.current = { x: event.clientX, y: event.clientY, ox: offset.x, oy: offset.y }
    setDragging(true)
  }

  const onPointerMove = (event: React.PointerEvent) => {
    if (!dragStart.current) return
    const { x, y, ox, oy } = dragStart.current
    setOffset(clampOffset(ox + event.clientX - x, oy + event.clientY - y, scale))
  }

  const endDrag = () => {
    dragStart.current = null
    setDragging(false)
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = 60
    if (event.key === '+' || event.key === '=') applyScale(scale * 1.25)
    else if (event.key === '-') applyScale(scale / 1.25)
    else if (event.key === '0') reset()
    else if (event.key.startsWith('Arrow')) {
      event.preventDefault()
      const dx = event.key === 'ArrowLeft' ? step : event.key === 'ArrowRight' ? -step : 0
      const dy = event.key === 'ArrowUp' ? step : event.key === 'ArrowDown' ? -step : 0
      setOffset((o) => clampOffset(o.x + dx, o.y + dy, scale))
    }
  }

  const toggleFullscreen = () => {
    const el = fullscreenRef.current
    if (!el) return
    if (document.fullscreenElement) document.exitFullscreen()
    else el.requestFullscreen?.()
  }

  const selectImage = (index: number) => {
    setActiveIndex(index)
    reset()
  }

  const toggleMarks = () => {
    if (!canToggleMarks) return
    selectImage(active.com_marcacao ? unmarkedIndex : markedIndex)
  }

  const activeMagnification = MAGNIFICATIONS.find((m) => Math.abs(m.scale - scale) < 0.01)?.label

  const controlButton =
    'flex size-9 items-center justify-center text-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:opacity-40'

  return (
    <section aria-label="Visualizador da lâmina" className="flex flex-col overflow-hidden rounded-lg border border-border bg-card">
      <div
        ref={fullscreenRef}
        className={cn(
          'relative',
          isFullscreen ? 'flex h-screen w-screen flex-col bg-neutral-950' : 'bg-muted/60',
        )}
      >
        <div
          ref={containerRef}
          tabIndex={0}
          role="img"
          aria-label={`${titulo} — ${active.legenda}. Use + e − para zoom e as setas para mover.`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={onKeyDown}
          onDoubleClick={() => applyScale(scale * 2)}
          className={cn(
            'relative w-full touch-none select-none overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
            isFullscreen ? 'h-full flex-1' : 'aspect-video min-h-[300px] max-h-[75vh]',
            scale > 1 ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in',
          )}
        >
          <div
            className={cn('absolute inset-0', !dragging && 'transition-transform duration-300 ease-out')}
            style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})` }}
          >
            <Image
              key={active.url}
              src={active.url || '/placeholder.svg'}
              alt=""
              fill
              priority
              unoptimized
              sizes="100vw"
              draggable={false}
              className="object-contain"
            />
          </div>
        </div>

        <div className="absolute left-3 top-3 z-10 flex flex-col overflow-hidden rounded-md border border-border bg-card shadow-sm">
          <button type="button" onClick={() => applyScale(scale * 1.25)} className={controlButton} aria-label="Aproximar" disabled={scale >= MAX_SCALE}>
            <Plus className="size-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => applyScale(scale / 1.25)} className={cn(controlButton, 'border-t border-border')} aria-label="Afastar" disabled={scale <= MIN_SCALE}>
            <Minus className="size-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={reset} className={cn(controlButton, 'border-t border-border')} aria-label="Restaurar visão inicial">
            <Home className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className={cn(controlButton, 'border-t border-border')}
            aria-label={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
          >
            {isFullscreen ? <Minimize className="size-4" aria-hidden="true" /> : <Expand className="size-4" aria-hidden="true" />}
          </button>
        </div>

        <p className="absolute bottom-3 right-3 z-10 rounded bg-card/95 px-2 py-1 font-mono text-xs text-foreground shadow-sm" aria-live="polite">
          {active.legenda} • zoom {scale.toFixed(1)}×
        </p>
      </div>

      <div className="flex flex-col gap-4 border-t border-border px-4 py-4 md:flex-row md:flex-wrap md:items-center md:justify-center md:gap-6">
        <div className="flex items-center gap-2" role="group" aria-label="Aumento">
          <span className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Aumento:</span>
          {MAGNIFICATIONS.map((m) => (
            <button
              key={m.label}
              type="button"
              onClick={() => applyScale(m.scale)}
              aria-pressed={activeMagnification === m.label}
              className={cn(
                'rounded-md border px-3 py-1.5 text-sm font-medium tabular-nums transition-colors',
                activeMagnification === m.label
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-foreground hover:border-primary hover:text-primary',
              )}
            >
              {m.label}
            </button>
          ))}
        </div>

        <span className="hidden h-6 w-px bg-border md:block" aria-hidden="true" />

        <label
          className={cn(
            'flex items-center gap-2 rounded-md border border-border px-3 py-1.5 text-sm font-medium',
            !canToggleMarks ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:border-primary',
          )}
        >
          <input
            type="checkbox"
            checked={active.com_marcacao}
            onChange={toggleMarks}
            disabled={!canToggleMarks}
            className="size-4 accent-primary"
          />
          Exibir Setas/Marcações
          <Tag className="size-4" aria-hidden="true" />
        </label>
      </div>

      {images.length > 1 && (
        <div className="border-t border-border px-4 py-4">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Imagens complementares</p>
          <ul className="flex gap-3 overflow-x-auto pb-1">
            {images.map((img, index) => (
              <li key={`${img.url}-${index}`} className="shrink-0">
                <button
                  type="button"
                  onClick={() => selectImage(index)}
                  aria-pressed={index === activeIndex}
                  className={cn(
                    'flex w-36 flex-col gap-1.5 rounded-md border-2 p-1 text-left transition-colors',
                    index === activeIndex ? 'border-primary' : 'border-transparent hover:border-border',
                  )}
                >
                  <span className="relative block aspect-[4/3] overflow-hidden rounded bg-muted">
                    <Image src={img.url || '/placeholder.svg'} alt="" fill sizes="144px" className="object-cover" />
                  </span>
                  <span className="line-clamp-2 px-1 text-xs leading-snug text-foreground">
                    {img.legenda} <span className="text-muted-foreground">({img.aumento})</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
