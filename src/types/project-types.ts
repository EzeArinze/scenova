export type ProjectMode = 'photo' | 'ugc' | 'template'
export type ProjectStatus = 'drafting' | 'ready'
export type Platform = 'tiktok' | 'reels' | 'shorts' | 'instagram'
export type Tone = 'casual' | 'energetic' | 'premium' | 'funny'
export type Ratio = '9:16' | '1:1' | '16:9'

export type StillKind = 'presenter' | 'presenter-close' | 'product'

export type Scene = {
  id: string
  title: string
  action: string
  line: string
  caption: string
  seconds: number
  still: StillKind
  updating: boolean
}

export type ProductAnalysis = {
  label: string
  productName: string
  category: string
  confirmed: boolean
  omittedClaims: string[]
}

export type ProjectBrief = {
  idea: string
  photoUrls: string[]
  platform: Platform | null
  tone: Tone | null
  questionsDone: boolean
}

export type Presenter = {
  id: string
  name: string
  vibe: string
  gradient: string
  imageUrl: string | null
}

export type Project = {
  id: string
  name: string
  mode: ProjectMode
  status: ProjectStatus
  brief: ProjectBrief
  analysis: ProductAnalysis | null
  scenes: Scene[]
  plannedScenes: number
  presenterId: string | null
  ratio: Ratio
  versions: number
}
