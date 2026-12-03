import type { CascaderProps } from 'tdesign-vue-next'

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

export type RawBreachAffix = {
  ModFamilyList: string[]
  Level: string
  Name: string
  ModGenerationTypeID: string
  DropChance: number
  str: string
  fossil_no: string[]
  adds_no: string[]
  spawn_no: string[]
  mod_no: string[]
  mod_fossil_item: string[]
  hover: string
}

export type RawLiquidAffix = {
  Code: string
  Level: string
  ModGenerationTypeID: string
  ModFamilyList: string[]
  str: string
  fossil_no: string[]
  adds_no: string[]
  spawn_no: string[]
  mod_no: string[]
  reqlvl: number
  Name: string
}

export type RawDataFile = {
  normal: RawNormalAffix[]
  desecrated: RawDesecratedAffix[]
  essence: RawEssenceAffix[]
  perfect_essence: RawEssenceAffix[]
  // 插槽词缀
  destruction: RawAdditionalAffix[]
  marksman: RawAdditionalAffix[]
  decay: RawAdditionalAffix[]
  chronomancy: RawAdditionalAffix[]
  soul: RawAdditionalAffix[]
  berserking: RawAdditionalAffix[]
  // 裂隙树词缀
  breach_otherworldly: RawBreachAffix[]
  breach_minion: RawBreachAffix[]
  breach_caster: RawBreachAffix[]
  // 液化情感
  liquid: RawLiquidAffix[]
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
  breach_otherworldly: Affix[]
  breach_minion: Affix[]
  breach_caster: Affix[]
  liquid: Affix[]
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
  mod_no: string[]
}

export type ItemType =
  | TwoHandedWeapon
  | OneHandedWeapon
  | OffHand
  | 'rings'
  | 'amulets'
  | 'belts'
  | ArmourItemType
  | Jewels

export type TwoHandedWeapon =
  | 'bow'
  | 'crossbows'
  | 'quarterstaves'
  | 'staves'
  | 'talismans'
  | 'traps'
  | 'two_hand_axes'
  | 'two_hand_maces'
  | 'two_hand_swords'

export type OneHandedWeapon =
  | 'claws'
  | 'daggers'
  | 'flails'
  | 'one_hand_axes'
  | 'one_hand_maces'
  | 'one_hand_swords'
  | 'sceptres'
  | 'spears'
  | 'wands'

export type OffHand =
  'bucklers' | 'foci' | 'quivers' | 'shields_str' | 'shields_str_dex' | 'shields_str_int'

export type Jewels =
  | 'ruby'
  | 'lost_ruby'
  | 'emerald'
  | 'lost_emerald'
  | 'sapphire'
  | 'lost_sapphire'
  | 'diamond'
  | 'lost_diamond'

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
    otherWorldly?: boolean
  }
  maxPrefix: number
  maxSuffix: number
  maxLocked: number
  maxCrafted: number
  maxDesecrated: number
  socket: Socket
  omen: Omen
  catalyst?: Catalyst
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

export const ITEM_TYPE_OPTIONS: CascaderProps['options'] = [
  {
    label: '双手武器',
    value: 'weapon',
    children: [
      { value: 'bow', label: '弓' },
      { value: 'crossbows', label: '十字弩' },
      { value: 'quarterstaves', label: '细仗' },
      { value: 'staves', label: '法杖' },
      { value: 'talismans', label: '魔符' },
      { value: 'traps', label: '陷阱' },
      { value: 'two_hand_axes', label: '双手斧' },
      { value: 'two_hand_maces', label: '双手锤' },
      { value: 'two_hand_swords', label: '双手剑' },
    ],
  },
  {
    label: '单手武器',
    value: 'one_hand_weapon',
    children: [
      { value: 'claws', label: '爪' },
      { value: 'daggers', label: '匕首' },
      { value: 'flails', label: '连枷' },
      { value: 'one_hand_axes', label: '单手斧' },
      { value: 'one_hand_maces', label: '单手锤' },
      { value: 'one_hand_swords', label: '单手剑' },
      { value: 'sceptres', label: '权杖' },
      { value: 'spears', label: '长矛' },
      { value: 'wands', label: '法杖' },
    ],
  },
  {
    label: '副手',
    value: 'off_hand',
    children: [
      { value: 'bucklers', label: '小圆盾' },
      { value: 'foci', label: '法器' },
      { value: 'quivers', label: '箭袋' },
      { value: 'shields_str', label: '护甲盾' },
      { value: 'shields_str_dex', label: '护甲-闪避-盾' },
      { value: 'shields_str_int', label: '护甲-护盾-盾' },
    ],
  },
  {
    label: '首饰和腰带',
    value: 'others',
    children: [
      { value: 'amulets', label: '项链' },
      { value: 'rings', label: '戒指' },
      { value: 'belts', label: '腰带' },
    ],
  },
  {
    label: '手套',
    value: 'gloves',
    children: [
      { value: 'gloves_dex', label: '闪避手套' },
      { value: 'gloves_int', label: '护盾手套' },
      { value: 'gloves_str', label: '护甲手套' },
      { value: 'gloves_dex_int', label: '闪避-护盾-手套' },
      { value: 'gloves_str_dex', label: '护甲-闪避-手套' },
      { value: 'gloves_str_int', label: '护甲-护盾-手套' },
    ],
  },
  {
    label: '衣服',
    value: 'armours',
    children: [
      { value: 'armours_dex', label: '闪避衣服' },
      { value: 'armours_dex_int', label: '闪避-护盾-衣服' },
      { value: 'armours_int', label: '护盾衣服' },
      { value: 'armours_str', label: '护甲衣服' },
      { value: 'armours_str_dex', label: '护甲-闪避-衣服' },
      { value: 'armours_str_int', label: '护甲-护盾-衣服' },
    ],
  },
  {
    label: '头盔',
    value: 'helmets',
    children: [
      { value: 'helmets_dex', label: '闪避头盔' },
      { value: 'helmets_dex_int', label: '闪避-护盾-头盔' },
      { value: 'helmets_int', label: '护盾头盔' },
      { value: 'helmets_str', label: '护甲头盔' },
      { value: 'helmets_str_dex', label: '护甲-闪避-头盔' },
      { value: 'helmets_str_int', label: '护甲-护盾-头盔' },
    ],
  },
  {
    label: '鞋子',
    value: 'boots',
    children: [
      { value: 'boots_dex', label: '闪避鞋子' },
      { value: 'boots_dex_int', label: '闪避-护盾-鞋子' },
      { value: 'boots_int', label: '护盾鞋子' },
      { value: 'boots_str', label: '护甲鞋子' },
      { value: 'boots_str_dex', label: '护甲-闪避-鞋子' },
      { value: 'boots_str_int', label: '护甲-护盾-鞋子' },
    ],
  },
  {
    label: '宝石',
    value: 'jewel',
    children: [
      { value: 'ruby', label: '红玉' },
      { value: 'lost_ruby', label: '失落红玉' },
      { value: 'emerald', label: '翡翠' },
      { value: 'lost_emerald', label: '失落翡翠' },
      { value: 'sapphire', label: '蓝宝石' },
      { value: 'lost_sapphire', label: '失落蓝宝石' },
      { value: 'diamond', label: '钻石' },
      { value: 'lost_diamond', label: '失落钻石' },
    ],
  },
]

export const ITEM_RARITY_OPTIONS: Record<ItemRarity, { value: ItemRarity; label: string }> = {
  normal: { value: 'normal', label: '普通' },
  magic: { value: 'magic', label: '魔法' },
  rare: { value: 'rare', label: '稀有' },
}

export const TYPE_TEXT: Record<AffixType, string> = {
  normal: '物品',
  desecrated: '深渊',
  essence: '精华',
  alloy: '合金',
  destruction: '增幅',
  marksman: '增幅',
  decay: '增幅',
  chronomancy: '增幅',
  soul: '增幅',
  berserking: '增幅',
  breach_otherworldly: '异界',
  breach_caster: '裂隙',
  breach_minion: '裂隙',
  liquid: '情感',
}

export const isJewels = (type: ItemType) =>
  type === 'ruby' ||
  type === 'emerald' ||
  type === 'sapphire' ||
  type === 'diamond' ||
  type === 'lost_diamond' ||
  type === 'lost_sapphire' ||
  type === 'lost_emerald' ||
  type === 'lost_ruby'

export const limit = (type: ItemType) => {
  if (isJewels(type))
    return {
      prefix: 2,
      suffix: 2,
    }

  return {
    prefix: 3,
    suffix: 3,
  }
}

export const isRingAmuletsBelt = (type: ItemType) => {
  return type === 'rings' || type === 'amulets' || type === 'belts'
}

export const ARMOURS = ['gloves', 'boots', 'armours', 'helmets'] as const
export const ARMOUR_TYPE = ['str', 'dex', 'int', 'str_dex', 'str_int', 'dex_int'] as const

export type ArmourSlot = (typeof ARMOURS)[number]
export type ArmourAttr = (typeof ARMOUR_TYPE)[number]
export type ArmourItemType = `${ArmourSlot}_${ArmourAttr}`

export type Omen = Record<
  | 'whittling'
  | 'sinistralErasure'
  | 'dextralErasure'
  | 'sinistralCoronation'
  | 'dextralCoronation'
  | 'homogenisingCoronation'
  | 'greaterExaltation'
  | 'sinistralExaltation'
  | 'dextralExaltation'
  | 'catalysingExaltation'
  | 'greaterAnnulment'
  | 'sinistralAnnulment'
  | 'dextralAnnulment'
  | 'dextralCrystallisation'
  | 'sinistralCrystallisation'
  | 'abyssalEchoes'
  | 'theSovereign'
  | 'theLiege'
  | 'theBlackBlooded'
  | 'light'
  | 'sinistralNecromancy'
  | 'dextralNecromancy',
  boolean
>

export const OMEN_MAP: Record<keyof Omen, string> = {
  // 混沌石相关
  whittling: '消减预兆',
  sinistralErasure: '左旋抹除预兆',
  dextralErasure: '右旋抹除预兆',
  // 富豪石相关
  sinistralCoronation: '左旋加冕预兆',
  dextralCoronation: '右旋加冕预兆',
  homogenisingCoronation: '同质化加冕预兆',
  // 崇高石相关
  greaterExaltation: '强效崇高预兆',
  sinistralExaltation: '左旋崇高预兆',
  dextralExaltation: '右旋崇高预兆',
  catalysingExaltation: '催化崇高预兆',
  // 剥离石相关
  greaterAnnulment: '强效剥离预兆',
  sinistralAnnulment: '左旋剥离预兆',
  dextralAnnulment: '右旋剥离预兆',
  // 精华相关
  dextralCrystallisation: '右旋结晶预兆',
  sinistralCrystallisation: '左旋结晶预兆',
  // 深渊相关
  sinistralNecromancy: '左旋死灵预兆',
  dextralNecromancy: '右旋死灵预兆',
  abyssalEchoes: '深渊回响预兆',
  light: '光明预兆',
  theSovereign: '至高预兆',
  theLiege: '领主预兆',
  theBlackBlooded: '黑血预兆',
}

type CascaderOption = NonNullable<CascaderProps['options']>[number]
export const findOptionLabel = (
  options: CascaderProps['options'],
  value: string | number,
): string | undefined => {
  if (!options) return undefined

  for (const option of options) {
    if (option.value === value) return option.label as string

    const child = option.children as CascaderOption[] | undefined
    if (child?.length) {
      const found = findOptionLabel(child, value)
      if (found) return found
    }
  }

  return undefined
}

export type ProcessStep = {
  currency?: string
  omen?: keyof Omen
  affixes: Affix[]
}

export type Catalyst =
  | 'flesh' // 生命 (Life)
  | 'neural' // 魔力 (Mana)
  | 'carapace' // 防御 (Armour/Evasion/Energy Shield)
  | 'uulNetol' // 物理 (Physical)
  | 'xoph' // 火焰 (Fire)
  | 'tul' // 冰霜 (Cold)
  | 'esh' // 闪电 (Lightning)
  | 'chayula' // 混沌 (Chaos)
  | 'reaver' // 攻击 (Attack)
  | 'sibilant' // 施法/法术 (Caster/Spell)
  | 'skittering' // 速度 (Speed)
  | 'adaptive' // 属性 (Attribute)
  | 'necrotic' // 召唤生物

export const CATALYST_MAP: Record<Catalyst, { label: string; value: Catalyst }> = {
  flesh: { label: '血肉催化剂 (生命)', value: 'flesh' },
  neural: { label: '神经催化剂 (魔力)', value: 'neural' },
  carapace: { label: '甲壳催化剂 (防御)', value: 'carapace' },
  uulNetol: { label: '乌尔-奈托尔催化剂 (物理)', value: 'uulNetol' },
  xoph: { label: '索伏催化剂 (火焰)', value: 'xoph' },
  tul: { label: '图尔催化剂 (冰霜)', value: 'tul' },
  esh: { label: '艾许催化剂 (闪电)', value: 'esh' },
  chayula: { label: '夏乌拉催化剂 (混沌)', value: 'chayula' },
  reaver: { label: '掠夺者催化剂 (攻击)', value: 'reaver' },
  sibilant: { label: '嘶鸣催化剂 (施法)', value: 'sibilant' },
  skittering: { label: '疾行催化剂 (速度)', value: 'skittering' },
  adaptive: { label: '自适应催化剂 (属性)', value: 'adaptive' },
  necrotic: { label: '死灵催化剂 (召唤生物)', value: 'necrotic' },
}

export const CATALYST_TAG_MAP: Record<Catalyst, string[]> = {
  flesh: ['life'], // 生命
  neural: ['mana'], // 魔力
  carapace: ['defences'], // 防御（护甲/闪避/能量护盾）
  uulNetol: ['physical'], // 物理
  xoph: ['fire'], // 火焰
  tul: ['cold'], // 冰霜
  esh: ['lightning'], // 闪电
  chayula: ['chaos'], // 混沌
  reaver: ['attack'], // 攻击
  sibilant: ['caster'], // 施法
  skittering: ['speed'], // 速度
  adaptive: ['attribute'], // 属性
  necrotic: ['minion'], // 召唤生物
}
