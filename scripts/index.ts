import { readdir } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import jsonfile from 'jsonfile'
import type {
  Affix,
  AffixType,
  DataFile,
  RawAdditionalAffix,
  RawBreachAffix,
  RawDataFile,
  RawDesecratedAffix,
  RawEssenceAffix,
  RawLiquidAffix,
  RawNormalAffix,
} from '../src/types'
import { PLACEHOLDER_PREFIX_AFFIX, PLACEHOLDER_SUFFIX_AFFIX } from '../src/data/placeholder'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const rawDataDir = resolve(__dirname, '../src/data/raw')
const dataDir = resolve(__dirname, '../src/data/done')

async function transformAllRawDataFiles() {
  try {
    const files = await readdir(rawDataDir)
    const jsonFiles = files.filter((file) => file.endsWith('.json'))

    for (const file of jsonFiles) {
      const inputPath = join(rawDataDir, file)
      const outputPath = join(dataDir, file)

      console.log(`Processing ${inputPath}`)

      const rawDataFile = (await jsonfile.readFile(inputPath)) as RawDataFile

      // 这个池子有精华、深渊精华和合金
      const essenceAndAlloy = rawDataFile.essence
        .concat(rawDataFile.perfect_essence)
        .map(createCraftedAffix)

      const fileContent: DataFile = {
        normal: rawDataFile.normal.map(createAffix),
        desecrated: rawDataFile.desecrated
          .map(createAffix)
          .concat(PLACEHOLDER_PREFIX_AFFIX, PLACEHOLDER_SUFFIX_AFFIX),
        essence: essenceAndAlloy.filter((a) => a.type === 'essence'),
        alloy: essenceAndAlloy.filter((a) => a.type === 'alloy'),
        destruction: rawDataFile.destruction.map((a) => createAdditionalAffix(a, 'destruction')),
        marksman: rawDataFile.marksman.map((a) => createAdditionalAffix(a, 'marksman')),
        decay: rawDataFile.decay.map((a) => createAdditionalAffix(a, 'decay')),
        chronomancy: rawDataFile.chronomancy.map((a) => createAdditionalAffix(a, 'chronomancy')),
        soul: rawDataFile.soul.map((a) => createAdditionalAffix(a, 'soul')),
        berserking: rawDataFile.berserking.map((a) => createAdditionalAffix(a, 'berserking')),
        breach_otherworldly: rawDataFile.breach_otherworldly.map((a) =>
          createBreachAffix(a, 'breach_otherworldly'),
        ),
        breach_minion: rawDataFile.breach_minion.map((a) => createBreachAffix(a, 'breach_minion')),
        breach_caster: rawDataFile.breach_caster.map((a) => createBreachAffix(a, 'breach_caster')),
        liquid: rawDataFile.liquid.map((a) => createLiquidAffix(a, 'liquid')),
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

  const type: AffixType = hasType ? 'desecrated' : 'normal'

  const family = rawAffix.ModFamilyList?.[0] ?? rawAffix.Name

  const id = `${type}-${family}-${tags.join('-')}-${rawAffix.ModGenerationTypeID}`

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

  const type: AffixType = rawAffix.IsAlloy ? 'alloy' : 'essence'

  const id = `${type}-${family}-${tags.join('-')}-${rawAffix.ModGenerationTypeID}`

  return {
    type,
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

function createAdditionalAffix(rawAffix: RawAdditionalAffix, type: AffixType): Affix {
  const tags = rawAffix.fossil_no.map((rawTag) => stripHtmlTags(rawTag))

  const family = rawAffix.ModFamilyList?.[0] ?? rawAffix.Name

  const id = `${type}-${family}-${tags.join('-')}-${rawAffix.ModGenerationTypeID}`

  return {
    type,
    name: stripHtmlTags(rawAffix.str),
    id,
    isPrefix: rawAffix.ModGenerationTypeID === '1',
    tags,
    dropChance: Number(rawAffix.DropChance),
    level: Number(rawAffix.reqlvl),
    currency: stripHtmlTags(rawAffix.Name),
  }
}

function createBreachAffix(rawAffix: RawBreachAffix, type: AffixType): Affix {
  const tags = rawAffix.fossil_no.map((rawTag) => stripHtmlTags(rawTag))

  const family = rawAffix.ModFamilyList?.[0] ?? rawAffix.Name

  const id = `${type}-${family}-${tags.join('-')}-${rawAffix.ModGenerationTypeID}`

  return {
    type,
    name: stripHtmlTags(rawAffix.str),
    id,
    isPrefix: rawAffix.ModGenerationTypeID === '1',
    tags,
    dropChance: Number(rawAffix.DropChance),
    level: Number(rawAffix.Level),
    currency: stripHtmlTags(rawAffix.Name),
  }
}

function createLiquidAffix(rawAffix: RawLiquidAffix, type: AffixType): Affix {
  const tags = rawAffix.fossil_no.map((rawTag) => stripHtmlTags(rawTag))

  const family = rawAffix.ModFamilyList?.[0] ?? rawAffix.Name

  const id = `${type}-${family}-${tags.join('-')}-${rawAffix.ModGenerationTypeID}`

  return {
    type,
    name: stripHtmlTags(rawAffix.str),
    id,
    isPrefix: rawAffix.ModGenerationTypeID === '1',
    tags,
    dropChance: 0, // 液化情感没有dropChance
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
