export type RawNormalAffix = {
  Name: string
  Level: string
  ModGenerationTypeID: string
  ModFamilyList: string[]
  DropChance: string
  str: string
  fossil_no: string[]
  adds_no: string[]
  spawn_no: string[]
  mod_no: string[]
  mod_fossil_item: string[]
  hover: string
}

export type RawDesecratedAffix = RawNormalAffix & {
  type: string
}

export type RawEssenceAffix = Omit<RawNormalAffix, 'mod_fossil_item' | 'hover'> & {
  type: string
  Code: string // affix id
  reqlvl: number // 精华使用的最低装备等级
  IsAlloy: boolean // 是否是合金
  Removes: boolean // 使用时是否移除词条，搭配IsPerfect判断是否是深渊精华
  IsPerfect: string // '1' 完美精华 '0' 非完美精华
}

export type RawAdditionalAffix = {
  type: string
  Level: string
  DropChance: number
  ModGenerationTypeID: string
  mod_no: string[]
  fossil_no: string[]
  Code: string
  ModTypeID: string
  ModDomainsID: string
  ModFamilyList: string[]
  TagsList: string[]
  WeightList: string[]
  ID: string
  Name: string
  str: string
  adds_no: string[]
  spawn_no: string[]
  reqlvl: number
}

export type RawDataFile = {
  normal: RawNormalAffix[]
  desecrated: RawDesecratedAffix[]
  essence: RawEssenceAffix[]
  perfect_essence: RawEssenceAffix[]
  destruction: RawAdditionalAffix[]
  marksman: RawAdditionalAffix[]
  decay: RawAdditionalAffix[]
  chronomancy: RawAdditionalAffix[]
  soul: RawAdditionalAffix[]
  berserking: RawAdditionalAffix[]
}

export type AffixType = keyof DataFile

export type DataFile = {
  normal: Affix[]
  desecrated: Affix[]
  essence: Affix[]
  alloy: Affix[]
  destruction: Affix[]
  marksman: Affix[]
  decay: Affix[]
  chronomancy: Affix[]
  soul: Affix[]
  berserking: Affix[]
}

export type Affix = {
  type: AffixType
  name: string
  currency: string
  isPrefix: boolean
  id: string
  tags: string[]
  dropChance: number
  level: number
  isAlloy?: boolean
  removes?: boolean
}

export type ItemType = 'bow' | 'gloves' | 'boots' | 'armours' | 'helmets'
export type ItemRarity = 'normal' | 'magic' | 'rare'

export type Item = {
  type: ItemType
  level: number
  rarity: ItemRarity
  affixesMap: Map<string, AffixStatus>
  additionalAffixEnable: Map<keyof DataFile, boolean>
  step: number
  unrevealed: {
    min: number
    max: number
    reset?: boolean
  }
  maxPrefix: number
  maxSuffix: number
  maxLocked: number
  maxCrafted: number
  maxDesecrated: number
  socket: Socket
}

export type AffixStatus = {
  level: number
  isPrefix: boolean
  locked: boolean
  desecrated: boolean
  crafted: boolean
}

export type Socket = Record<
  | keyof Pick<
      DataFile,
      'destruction' | 'marksman' | 'chronomancy' | 'decay' | 'soul' | 'berserking'
    >
  | 'increaseSuffix'
  | 'increaseCrafted',
  boolean
>
