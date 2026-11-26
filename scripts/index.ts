import { readdir } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import jsonfile from 'jsonfile'
import { PLACEHOLDER_PREFIX_AFFIX, PLACEHOLDER_SUFFIX_AFFIX } from '../src/data/placeholder.ts'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const rawDataDir = resolve(__dirname, '../src/data/raw')
const dataDir = resolve(__dirname, '../src/data/done')

type RawNormalAffix = {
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

type RawDesecratedAffix = RawNormalAffix & {
  type: string
}

type RawEssenceAffix = Omit<RawNormalAffix, 'mod_fossil_item' | 'hover'> & {
  type: string
  Code: string // affix id
  reqlvl: number // 精华使用的最低装备等级
  IsAlloy: boolean // 是否是合金
  Removes: boolean // 使用时是否移除词条，搭配IsPerfect判断是否是深渊精华
  IsPerfect: string // '1' 完美精华 '0' 非完美精华
}

type RawAdditionalAffix = {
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

export type Affix = {
  type: string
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

export type DataFile = {
  normal: Affix[]
  desecrated: Affix[]
  essence: Affix[]
  alloy: Affix[]
  destruction: Affix[]
}

type RawDataFile = {
  normal: RawNormalAffix[]
  desecrated: RawDesecratedAffix[]
  essence: RawEssenceAffix[]
  perfect_essence: RawEssenceAffix[]
  destruction: RawAdditionalAffix[]
}

async function transformAllRawDataFiles() {
  try {
    const files = await readdir(rawDataDir)
    const jsonFiles = files.filter((file) => file.endsWith('.json'))

    for (const file of jsonFiles) {
      const inputPath = join(rawDataDir, file)
      const outputPath = join(dataDir, file)

      console.log(`Processing ${inputPath}`)

      const rawDataFile = (await jsonfile.readFile(inputPath)) as RawDataFile

      const essenceAndAlloy = rawDataFile.essence
        .map(createCraftedAffix)
        .concat(rawDataFile.perfect_essence.map(createCraftedAffix))

      const fileContent: DataFile = {
        normal: rawDataFile.normal.map(createAffix),
        desecrated: rawDataFile.desecrated
          .map(createAffix)
          .concat(PLACEHOLDER_PREFIX_AFFIX, PLACEHOLDER_SUFFIX_AFFIX),
        // 这个池子有精华、深渊精华和合金
        essence: essenceAndAlloy.filter((a) => a.type === 'essence'),
        alloy: essenceAndAlloy.filter((a) => a.type === 'alloy'),
        destruction: rawDataFile.destruction.map(createAdditionalAffix),
      }

      await jsonfile.writeFile(outputPath, fileContent, { spaces: 2 })
    }

    console.log('All raw files processed successfully.')
  } catch (error) {
    console.error('An error occurred during processing:', error)
    process.exit(1)
  }
}

// todo: 对原始数据进行筛查affix family id是否唯一
function createAffix(rawAffix: RawNormalAffix | RawDesecratedAffix): Affix {
  const tags = rawAffix.fossil_no.map((rawTag) => stripHtmlTags(rawTag))

  const hasType = 'type' in rawAffix && rawAffix.type

  const type = hasType ? rawAffix.type : 'normal'

  const family = rawAffix.ModFamilyList?.[0] ?? rawAffix.Name

  const id = `${type}-${family}-${tags.join('-')}`

  return {
    type,
    name: stripHtmlTags(rawAffix.str),
    id,
    isPrefix: rawAffix.ModGenerationTypeID === '1',
    tags,
    dropChance: Number(rawAffix.DropChance),
    level: Number(rawAffix.Level),
    currency: hasType ? stripHtmlTags(rawAffix.Name) : '',
  }
}

function createCraftedAffix(rawAffix: RawEssenceAffix): Affix {
  const tags = rawAffix.fossil_no.map((rawTag) => stripHtmlTags(rawTag))

  const family = rawAffix.ModFamilyList?.[0] ?? rawAffix.Name

  const id = `${rawAffix.type}-${family}-${tags.join('-')}-${rawAffix.ModGenerationTypeID}`

  return {
    type: rawAffix.IsAlloy ? 'alloy' : 'essence',
    name: stripHtmlTags(rawAffix.str),
    id,
    isPrefix: rawAffix.ModGenerationTypeID === '1',
    tags,
    dropChance: Number(rawAffix.DropChance),
    level: Number(rawAffix.reqlvl),
    isAlloy: rawAffix.IsAlloy,
    removes: rawAffix.Removes,
    currency: stripHtmlTags(rawAffix.Name),
  }
}

function createAdditionalAffix(rawAffix: RawAdditionalAffix): Affix {
  const tags = rawAffix.fossil_no.map((rawTag) => stripHtmlTags(rawTag))

  const family = rawAffix.ModFamilyList?.[0] ?? rawAffix.Name

  const id = `${rawAffix.type}-${family}-${tags.join('-')}-${rawAffix.ModGenerationTypeID}`

  return {
    type: 'additional',
    name: stripHtmlTags(rawAffix.str),
    id,
    isPrefix: rawAffix.ModGenerationTypeID === '1',
    tags,
    dropChance: Number(rawAffix.DropChance),
    level: Number(rawAffix.reqlvl),
    currency: stripHtmlTags(rawAffix.Name),
  }
}

const stripHtmlTags = (html: string): string => {
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&mdash;/g, '—')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()
}

try {
  transformAllRawDataFiles().then(() => console.log('done'))
} catch (error) {
  console.error(error)
}
