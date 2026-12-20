// The camera and the card recognition (MindAR 1.2.5, its Controller only). MindAR
// is served as it is from public/mindar and loaded here at run time, so it is not
// in the bundle and no other page downloads it.

/** Where MindAR puts a card: a 4x4 matrix, column by column. */
type Matrix = number[]

interface Update {
  type: string
  targetIndex: number
  worldMatrix?: Matrix | null
}

interface Controller {
  addImageTargets(url: string): Promise<{ dimensions: [number, number][] }>
  dummyRun(video: HTMLVideoElement): Promise<unknown>
  processVideo(video: HTMLVideoElement): void
  dispose(): void
}

type ControllerClass = new (options: {
  inputWidth: number
  inputHeight: number
  maxTrack: number
  onUpdate: (update: Update) => void
}) => Controller

/** A CSS transform that lays a flat box of the card's size over the card in the camera's picture. */
export function placement(m: Matrix, cardHeight: number, width: number, height: number): string {
  const f = height / 2 / Math.tan(Math.PI / 8)
  const point = (c: number) => {
    const x = m[c]
    const y = m[c + 1]
    const w = -m[c + 2]
    return [(width / 2) * w + f * x, (height / 2) * w - f * y, w]
  }
  const a = point(0)
  const b = point(4)
  const d = point(12)
  const down = b.map((q) => -q)
  const top = d.map((q, n) => q + cardHeight * b[n])
  const values = [a[0], a[1], 0, a[2], down[0], down[1], 0, down[2], 0, 0, 1, 0, top[0], top[1], 0, top[2]]
  return `matrix3d(${values.map((q, n) => (n === 10 ? 1 : q / top[2])).join(',')})`
}

/** What to tell someone whose camera did not start. */
export function cameraProblem(error: unknown): string {
  const name = error instanceof Error ? error.name : ''
  if (name === 'NotAllowedError' || name === 'SecurityError') {
    return "ELF: I can't see! The camera is blocked. On an iPhone, tap the button beside the web address, choose Website Settings, set Camera to Allow, then reload this page."
  }
  if (name === 'NotFoundError' || name === 'OverconstrainedError') {
    return "ELF: I can't find a camera here. Open this page on a phone with a camera, in Safari or Chrome."
  }
  return "ELF: Rudy jammed the camera. Close other apps that use it, check your connection, then try again."
}

interface Options {
  video: HTMLVideoElement
  /** Laid over the video at the camera picture's size; the letters go in it. */
  stage: HTMLElement
  cards: string
  letter: (card: number) => Promise<string>
  onReady: () => void
  onSeen: (seen: boolean) => void
  onProblem: (error: unknown) => void
}

/** Starts looking for cards. The function it returns stops the camera, at any point. */
export function startDecoder({ video, stage, cards, letter, onReady, onSeen, onProblem }: Options): () => void {
  let stopped = false
  let stream: MediaStream | undefined
  let controller: Controller | undefined
  const boxes = new Map<number, HTMLDivElement>()
  const visible = new Set<number>()

  const stop = () => {
    if (stopped) return
    stopped = true
    window.removeEventListener('resize', fit)
    stream?.getTracks().forEach((t) => t.stop())
    video.srcObject = null
    stage.replaceChildren()
    controller?.dispose()
  }

  // The stage covers the screen as the video does (object-fit: cover).
  const fit = () => {
    const screen = stage.parentElement!
    const k = Math.max(screen.clientWidth / video.width, screen.clientHeight / video.height)
    stage.style.width = `${video.width}px`
    stage.style.height = `${video.height}px`
    stage.style.transform = `scale(${k}) translate(-50%, -50%)`
  }

  // A card's box, with its letter asked for the first time the card is seen.
  const boxFor = (card: number, [width, height]: [number, number]) => {
    let box = boxes.get(card)
    if (box) return box
    const made = document.createElement('div')
    made.className = 'decoder-letter'
    made.style.width = `${width}px`
    made.style.height = `${height}px`
    made.style.fontSize = `${height * 0.75}px`
    stage.append(made)
    boxes.set(card, made)
    letter(card).then(
      (text) => (made.textContent = text),
      // Asked again if the card is still in view a little later.
      () =>
        setTimeout(() => {
          made.remove()
          boxes.delete(card)
        }, 2000)
    )
    return made
  }

  const run = async () => {
    if (!navigator.mediaDevices?.getUserMedia) throw new DOMException('No camera', 'NotFoundError')
    const got = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } },
    })
    if (stopped) return got.getTracks().forEach((t) => t.stop())
    stream = got
    video.srcObject = got
    await video.play()
    while (!video.videoWidth && !stopped) await new Promise((r) => setTimeout(r, 50))
    if (stopped) return
    // MindAR reads the picture's size from these.
    video.width = video.videoWidth
    video.height = video.videoHeight
    fit()
    window.addEventListener('resize', fit)

    // A full address: the dev server rewrites a bare path and then refuses a public file.
    const url = new URL('/mindar/mindar-image.prod.js', window.location.origin).href
    const { Controller } = (await import(/* @vite-ignore */ url)) as { Controller: ControllerClass }
    if (stopped) return
    let dimensions: [number, number][] = []
    const made = new Controller({
      inputWidth: video.width,
      inputHeight: video.height,
      maxTrack: 1,
      onUpdate: ({ type, targetIndex, worldMatrix }) => {
        if (stopped || type !== 'updateMatrix') return
        if (worldMatrix) {
          const box = boxFor(targetIndex, dimensions[targetIndex])
          box.style.transform = placement(worldMatrix, dimensions[targetIndex][1], video.width, video.height)
          box.style.display = box.textContent ? 'flex' : 'none'
          visible.add(targetIndex)
        } else {
          const box = boxes.get(targetIndex)
          if (box) box.style.display = 'none'
          visible.delete(targetIndex)
        }
        onSeen(visible.size > 0)
      },
    })
    controller = made
    dimensions = (await made.addImageTargets(cards)).dimensions
    if (stopped) return
    await made.dummyRun(video)
    if (stopped) return
    made.processVideo(video)
    onReady()
  }

  run().catch((error) => {
    if (stopped) return
    stop()
    onProblem(error)
  })
  return stop
}
