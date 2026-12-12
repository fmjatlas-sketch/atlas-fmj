'use client'

import Image from 'next/image'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Expand, Home, MapPin, Minimize, Minus, Plus, Tag } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { LaminaImagem, LaminaMarcacao } from '@/lib/types'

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
  marcacoes?: LaminaMarcacao[]
  focusedMarcacao?: LaminaMarcacao | null
  focusTrigger?: number
  onSelectMarcacao?: (marcacao: LaminaMarcacao | null) => void
}

export function SlideViewer({
  titulo,
  principal,
  complementares,
  marcacoes = [],
  focusedMarcacao = null,
  focusTrigger = 0,
  onSelectMarcacao,
}: Props) {
  const images = useMemo(() => [principal, ...complementares], [principal, complementares])
  const markedIndex = images.findIndex((img) => img.com_marcacao)
  const unmarkedIndex = images.findIndex((img) => !img.com_marcacao)
  const canToggleMarks = markedIndex !== -1 && unmarkedIndex !== -1

  const [activeIndex, setActiveIndex] = useState(0)
  const [scale, setScale] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showPins, setShowPins] = useState(true)
  const [activePinId, setActivePinId] = useState<string | null>(null)
  const [containerSize, setContainerSize] = useState({ w: 0, h: 0 })
  const [naturalSize, setNaturalSize] = useState({ w: 0, h: 0 })

  const sectionRef = useRef<HTMLElement>(null)
  const fullscreenRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const scaleRef = useRef(1)
  const offsetRef = useRef({ x: 0, y: 0 })
  const pointersRef = useRef>(new Map())
  const dragStart = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null)
  const pinchStart = useRef<{
    dist: number
    scale: number
    ox: number
    oy: number
    midX: number
    midY: number
  } | null>(null)
  const pendingFocusRef = useRef<LaminaMarcacao | null>(null)

  const active = images[activeIndex] ?? images[0]

  const currentMarcacoes = useMemo(
    () => marcacoes.filter((m) => m.imagem_url === active.url),
    [marcacoes, active.url],
  )

  const fittedBox = useMemo(() => {
    if (!containerSize.w || !containerSize.h) return null
    if (!naturalSize.w || !naturalSize.h) return { w: containerSize.w, h: containerSize.h }
    const ratio = Math.min(containerSize.w / naturalSize.w, containerSize.h / naturalSize.h)
    return { w: naturalSize.w * ratio, h: naturalSize.h * ratio }
  }, [containerSize, naturalSize])

  const clampOffset = useCallback((x: number, y: number, s: number) => {
    const el = containerRef.current
    if (!el) return { x, y }
    const maxX = ((s - 1) * el.clientWidth) / 2
    const maxY = ((s - 1) * el.clientHeight) / 2
    return { x: Math.max(-maxX, Math.min(maxX, x)), y: Math.max(-maxY, Math.min(maxY, y)) }
  }, [])

  const updateTransform = useCallback((nextScale: number, nextOffset: { x: number; y: number }) => {
    scaleRef.current = nextScale
    offsetRef.current = nextOffset
    setScale(nextScale)
    setOffset(nextOffset)
  }, [])

  const applyScale = useCallback(
    (next: number) => {
      const prevScale = scaleRef.current
      const prevOffset = offsetRef.current
      const s = Math.max(MIN_SCALE, Math.min(MAX_SCALE, next))
      const clamped = clampOffset((prevOffset.x * s) / prevScale, (prevOffset.y * s) / prevScale, s)
      updateTransform(s, clamped)
    },
    [clampOffset, updateTransform],
  )

  const reset = useCallback(() => {
    updateTransform(1, { x: 0, y: 0 })
  }, [updateTransform])

  const centerOnPoint = useCallback(
    (m: LaminaMarcacao, box: { w: number; h: number }) => {
      const targetScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, m.zoom || 2.5))
      const rawX = ((50 - m.x) / 100) * box.w * targetScale
      const rawY = ((50 - m.y) / 100) * box.h * targetScale
      updateTransform(targetScale, clampOffset(rawX, rawY, targetScale))
      setActivePinId(m.id)
      setShowPins(true)
    },
    [clampOffset, updateTransform],
  )

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const update = () => setContainerSize({ w: el.clientWidth, h: el.clientHeight })
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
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
      applyScale(scaleRef.current * (event.deltaY < 0 ? 1.15 : 1 / 1.15))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [applyScale])

  // Focus when a structure is clicked in DidacticPanel
  useEffect(() => {
    if (!focusedMarcacao || focusTrigger === 0) return
    const targetIdx = images.findIndex((img) => img.url === focusedMarcacao.imagem_url)
    sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setShowPins(true)
    setActivePinId(focusedMarcacao.id)

    if (targetIdx !== -1 && targetIdx !== activeIndex) {
      pendingFocusRef.current = focusedMarcacao
      setActiveIndex(targetIdx)
      setNaturalSize({ w: 0, h: 0 })
      reset()
    } else if (fittedBox) {
      centerOnPoint(focusedMarcacao, fittedBox)
    } else {
      pendingFocusRef.current = focusedMarcacao
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusTrigger, focusedMarcacao])

  // Apply pending focus once the newly switched image loads and has dimensions
  useEffect(() => {
    if (pendingFocusRef.current && fittedBox && naturalSize.w > 0) {
      const m = pendingFocusRef.current
      if (m.imagem_url === active.url) {
        pendingFocusRef.current = null
        centerOnPoint(m, fittedBox)
      }
    }
  }, [fittedBox, naturalSize, active.url, centerOnPoint])

  const startPinch = () => {
    const pts = Array.from(pointersRef.current.values())
    const el = containerRef.current
    if (pts.length < 2 || !el) return
    const [p1, p2] = pts
    const rect = el.getBoundingClientRect()
    const dist = Math.max(1, Math.hypot(p2.x - p1.x, p2.y - p1.y))
    const midX = (p1.x + p2.x) / 2 - (rect.left + rect.width / 2)
    const midY = (p1.y + p2.y) / 2 - (rect.top + rect.height / 2)
    dragStart.current = null
    pinchStart.current = {
      dist,
      scale: scaleRef.current,
      ox: offsetRef.current.x,
      oy: offsetRef.current.y,
      midX,
      midY,
    }
    setDragging(true)
  }

  const onPointerDown = (event: React.PointerEvent) => {
    if ((event.target as HTMLElement).closest('button')) return
    event.currentTarget.setPointerCapture(event.pointerId)
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY })

    if (pointersRef.current.size === 2) {
      startPinch()
    } else if (pointersRef.current.size === 1 && scaleRef.current > 1) {
      dragStart.current = {
        x: event.clientX,
        y: event.clientY,
        ox: offsetRef.current.x,
        oy: offsetRef.current.y,
      }
      setDragging(true)
    }
  }

  const onPointerMove = (event: React.PointerEvent) => {
    if (!pointersRef.current.has(event.pointerId)) return
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY })

    if (pointersRef.current.size === 2 && pinchStart.current && containerRef.current) {
      const [p1, p2] = Array.from(pointersRef.current.values())
      const rect = containerRef.current.getBoundingClientRect()
      const dist = Math.max(1, Math.hypot(p2.x - p1.x, p2.y - p1.y))
      const curMidX = (p1.x + p2.x) / 2 - (rect.left + rect.width / 2)
      const curMidY = (p1.y + p2.y) / 2 - (rect.top + rect.height / 2)

      const start = pinchStart.current
      const nextScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, start.scale * (dist / start.dist)))
      const ratio = nextScale / start.scale
      const nextOx = curMidX - (start.midX - start.ox) * ratio
      const nextOy = curMidY - (start.midY - start.oy) * ratio
      updateTransform(nextScale, clampOffset(nextOx, nextOy, nextScale))
      return
    }

    if (pointersRef.current.size === 1 && dragStart.current) {
      const { x, y, ox, oy } = dragStart.current
      const nextOffset = clampOffset(ox + event.clientX - x, oy + event.clientY - y, scaleRef.current)
      updateTransform(scaleRef.current, nextOffset)
    }
  }

  const endDrag = (event: React.PointerEvent) => {
    pointersRef.current.delete(event.pointerId)

    if (pointersRef.current.size < 2) {
      pinchStart.current = null
    }

    if (pointersRef.current.size === 1 && scaleRef.current > 1) {
      const [remaining] = Array.from(pointersRef.current.values())
      dragStart.current = {
        x: remaining.x,
        y: remaining.y,
        ox: offsetRef.current.x,
        oy: offsetRef.current.y,
      }
      setDragging(true)
    } else {
      dragStart.current = null
      setDragging(false)
    }
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = 60
    if (event.key === '+' || event.key === '=') applyScale(scaleRef.current * 1.25)
    else if (event.key === '-') applyScale(scaleRef.current / 1.25)
    else if (event.key === '0') reset()
    else if (event.key.startsWith('Arrow')) {
      event.preventDefault()
      const dx = event.key === 'ArrowLeft' ? step : event.key === 'ArrowRight' ? -step : 0
      const dy = event.key === 'ArrowUp' ? step : event.key === 'ArrowDown' ? -step : 0
      const nextOffset = clampOffset(offsetRef.current.x + dx, offsetRef.current.y + dy, scaleRef.current)
      updateTransform(scaleRef.current, nextOffset)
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
    setNaturalSize({ w: 0, h: 0 })
    setActivePinId(null)
    reset()
  }

  const toggleMarks = () => {
    if (!canToggleMarks) return
    selectImage(active.com_marcacao ? unmarkedIndex : markedIndex)
  }

  const handlePinClick = (m: LaminaMarcacao) => {
    setActivePinId(m.id)
    onSelectMarcacao?.(m)
    if (fittedBox) {
      centerOnPoint(m, fittedBox)
    }
  }

  const activeMagnification = MAGNIFICATIONS.find((m) => Math.abs(m.scale - scale) < 0.01)?.label

  const controlButton =
    'flex size-9 items-center justify-center text-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:opacity-40'

  return (
    <section
      ref={sectionRef}
      aria-label="Visualizador da lâmina"
      className="flex flex-col overflow-hidden rounded-lg border border-border bg-card"
    >
      <div
        ref={fullscreenRef}
        className={cn('relative', isFullscreen ? 'flex h-screen w-screen flex-col bg-neutral-950' : 'bg-muted/60')}
      >
        <div
          ref={containerRef}
          tabIndex={0}
          role="img"
          aria-label={`${titulo} — ${active.legenda}. Use o gesto de pinça, + e − para zoom e arraste para mover.`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={onKeyDown}
          onDoubleClick={(e) => {
            if ((e.target as HTMLElement).closest('button')) return
            if (scaleRef.current > 1.2) reset()
            else applyScale(2.5)
          }}
          className={cn(
            'relative flex w-full touch-none select-none items-center justify-center overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
            isFullscreen ? 'h-full flex-1' : 'aspect-video min-h-[300px] max-h-[75vh]',
            scale > 1 ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in',
          )}
        >
          <div
            className={cn('relative flex items-center justify-center', !dragging && 'transition-transform duration-300 ease-out')}
            style={{
              width: fittedBox ? `${fittedBox.w}px` : '100%',
              height: fittedBox ? `${fittedBox.h}px` : '100%',
              transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={active.url}
              src={active.url || '/placeholder.svg'}
              alt=""
              draggable={false}
              onLoad={(e) =>
                setNaturalSize({
                  w: e.currentTarget.naturalWidth,
                  h: e.currentTarget.naturalHeight,
                })
              }
              className="block size-full select-none object-contain"
            />

            {showPins && currentMarcacoes.length > 0 && (
              <div className="pointer-events-none absolute inset-0">
                {currentMarcacoes.map((m, idx) => {
                  const isActive = activePinId === m.id
                  return (
                    <div
                      key={m.id}
                      className="pointer-events-auto absolute"
                      style={{
                        left: `${m.x}%`,
                        top: `${m.y}%`,
                        transform: `translate(-50%, -50%) scale(${1 / scale})`,
                        zIndex: isActive ? 30 : 20,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => handlePinClick(m)}
                        aria-label={`Ver estrutura: ${m.estrutura}`}
                        className="group relative flex items-center justify-center"
                      >
                        {isActive && (
                          <span className="absolute size-9 animate-ping rounded-full bg-primary/50" aria-hidden="true" />
                        )}
                        <span
                          className={cn(
                            'relative flex size-7 items-center justify-center rounded-full border-2 border-white text-xs font-bold shadow-md transition-transform group-hover:scale-110',
                            isActive ? 'scale-110 bg-primary text-primary-foreground' : 'bg-primary/90 text-white',
                          )}
                        >
                          {idx + 1}
                        </span>
                        <span
                          className={cn(
                            'pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-card/95 px-2.5 py-1 text-xs font-semibold text-foreground shadow-md transition-opacity',
                            isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100',
                          )}
                        >
                          {m.estrutura}
                        </span>
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        <div className="absolute left-3 top-3 z-10 flex flex-col overflow-hidden rounded-md border border-border bg-card shadow-sm">
          <button type="button" onClick={() => applyScale(scaleRef.current * 1.25)} className={controlButton} aria-label="Aproximar" disabled={scale >= MAX_SCALE}>
            <Plus className="size-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => applyScale(scaleRef.current / 1.25)} className={cn(controlButton, 'border-t border-border')} aria-label="Afastar" disabled={scale <= MIN_SCALE}>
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

        {marcacoes.length > 0 && (
          <>
            <span className="hidden h-6 w-px bg-border md:block" aria-hidden="true" />
            <label className="flex cursor-pointer items-center gap-2 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:border-primary">
              <input
                type="checkbox"
                checked={showPins}
                onChange={(e) => setShowPins(e.target.checked)}
                className="size-4 accent-primary"
              />
              Pinos Interativos ({currentMarcacoes.length})
              <MapPin className="size-4 text-primary" aria-hidden="true" />
            </label>
          </>
        )}

        {canToggleMarks && (
          <>
            <span className="hidden h-6 w-px bg-border md:block" aria-hidden="true" />
            <label className="flex cursor-pointer items-center gap-2 rounded-md border border-border px-3 py-1.5 text-sm font-medium hover:border-primary">
              <input
                type="checkbox"
                checked={active.com_marcacao}
                onChange={toggleMarks}
                className="size-4 accent-primary"
              />
              Exibir Setas/Marcações
              <Tag className="size-4" aria-hidden="true" />
            </label>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="border-t border-border px-4 py-4">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Imagens complementares</p>
          <ul className="flex gap-3 overflow-x-auto pb-1">
            {images.map((img, index) => {
              const count = marcacoes.filter((m) => m.imagem_url === img.url).length
              return (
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
                      {count > 0 && (
                        <span className="absolute right-1 top-1 flex items-center gap-0.5 rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-primary-foreground shadow">
                          <MapPin className="size-2.5" />
                          {count}
                        </span>
                      )}
                    </span>
                    <span className="line-clamp-2 px-1 text-xs leading-snug text-foreground">
                      {img.legenda} <span className="text-muted-foreground">({img.aumento})</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </section>
  )
}
