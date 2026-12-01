import { mkdir, readdir, rm } from 'node:fs/promises'
import { dirname, join, relative, resolve } from 'node:path'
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

// 递归收集所有 .json 文件（返回绝对路径）
async function collectJsonFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true })
  const files: string[] = []

  for (const entry of entries) {
    const fullPath = join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...(await collectJsonFiles(fullPath)))
    } else if (entry.isFile() && entry.name.endsWith('.json')) {
      files.push(fullPath)
    }
  }

  return files
}

async function transformAllRawDataFiles() {
  try {
    // 1. 先收集 raw/ 下所有 JSON（失败时不清空 done/）
    const jsonFiles = await collectJsonFiles(rawDataDir)

    // 2. 清空整个 done/，重建
    await rm(dataDir, { recursive: true, force: true })
    await mkdir(dataDir, { recursive: true })

    for (const inputPath of jsonFiles) {
      // 3. 保持子文件夹结构
      const relPath = relative(rawDataDir, inputPath)
      const outputPath = join(dataDir, relPath)

      // 4. 创建输出子目录
      await mkdir(dirname(outputPath), { recursive: true })

      console.log(`Processing ${inputPath}`)

      const rawDataFile = (await jsonfile.readFile(inputPath)) as RawDataFile

      const normal = rawDataFile.normal.map((a) => createAffix(a, 1000))

      const averageDropChance = 1000

      // 这个池子有精华、深渊精华和合金
      const essenceAndAlloy = rawDataFile.essence
        .concat(rawDataFile.perfect_essence)
        .map((a) => createCraftedAffix(a, averageDropChance))

      const fileContent: DataFile = {
        normal,
        desecrated: rawDataFile.desecrated
          .map((a) => createAffix(a, averageDropChance))
          .concat(PLACEHOLDER_PREFIX_AFFIX, PLACEHOLDER_SUFFIX_AFFIX),
        essence: essenceAndAlloy.filter((a) => a.type === 'essence'),
        alloy: essenceAndAlloy.filter((a) => a.type === 'alloy'),
        destruction: rawDataFile.destruction.map((a) =>
          createAdditionalAffix(a, 'destruction', averageDropChance),
        ),
        marksman: rawDataFile.marksman.map((a) =>
          createAdditionalAffix(a, 'marksman', averageDropChance),
        ),
        decay: rawDataFile.decay.map((a) => createAdditionalAffix(a, 'decay', averageDropChance)),
        chronomancy: rawDataFile.chronomancy.map((a) =>
          createAdditionalAffix(a, 'chronomancy', averageDropChance),
        ),
        soul: rawDataFile.soul.map((a) => createAdditionalAffix(a, 'soul', averageDropChance)),
        berserking: rawDataFile.berserking.map((a) =>
          createAdditionalAffix(a, 'berserking', averageDropChance),
        ),
        breach_otherworldly: rawDataFile.breach_otherworldly.map((a) =>
          createBreachAffix(a, 'breach_otherworldly', averageDropChance),
        ),
        breach_minion: rawDataFile.breach_minion.map((a) =>
          createBreachAffix(a, 'breach_minion', averageDropChance),
        ),
        breach_caster: rawDataFile.breach_caster.map((a) =>
          createBreachAffix(a, 'breach_caster', averageDropChance),
        ),
        liquid: rawDataFile.liquid.map((a) => createLiquidAffix(a, 'liquid', averageDropChance)),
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
function createAffix(rawAffix: RawNormalAffix | RawDesecratedAffix, dropChance: number): Affix {
  const tags = rawAffix.fossil_no.map(stripHtmlTags)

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
    dropChance: hasType
      ? dropChance
      : Number(rawAffix.DropChance) < 10
        ? 500
        : Number(rawAffix.DropChance),
    level: Number(rawAffix.Level),
    currency: hasType ? stripHtmlTags(rawAffix.Name) : '',
    mod_no: rawAffix.mod_no.map(stripHtmlTags),
  }
}

function createCraftedAffix(rawAffix: RawEssenceAffix, dropChance: number): Affix {
  const tags = rawAffix.fossil_no.map(stripHtmlTags)

  const family = rawAffix.ModFamilyList?.[0] ?? rawAffix.Name

  const type: AffixType = rawAffix.IsAlloy ? 'alloy' : 'essence'

  const id = `${type}-${family}-${tags.join('-')}-${rawAffix.ModGenerationTypeID}`

  return {
    type,
    name: stripHtmlTags(rawAffix.str),
    id,
    isPrefix: rawAffix.ModGenerationTypeID === '1',
    tags,
    dropChance,
    level: Number(rawAffix.reqlvl),
    isAlloy: rawAffix.IsAlloy,
    removes: rawAffix.Removes,
    currency: stripHtmlTags(rawAffix.Name),
    mod_no: rawAffix.mod_no.map(stripHtmlTags),
  }
}

function createAdditionalAffix(
  rawAffix: RawAdditionalAffix,
  type: AffixType,
  dropChance: number,
): Affix {
  const tags = rawAffix.fossil_no.map(stripHtmlTags)

  const family = rawAffix.ModFamilyList?.[0] ?? rawAffix.Name

  const id = `${type}-${family}-${tags.join('-')}-${rawAffix.ModGenerationTypeID}`

  return {
    type,
    name: stripHtmlTags(rawAffix.str),
    id,
    isPrefix: rawAffix.ModGenerationTypeID === '1',
    tags,
    dropChance,
    level: Number(rawAffix.reqlvl),
    currency: stripHtmlTags(rawAffix.Name),
    mod_no: rawAffix.mod_no.map(stripHtmlTags),
  }
}

function createBreachAffix(rawAffix: RawBreachAffix, type: AffixType, dropChance: number): Affix {
  const tags = rawAffix.fossil_no.map(stripHtmlTags)

  const family = rawAffix.ModFamilyList?.[0] ?? rawAffix.Name

  const id = `${type}-${family}-${tags.join('-')}-${rawAffix.ModGenerationTypeID}`

  return {
    type,
    name: stripHtmlTags(rawAffix.str),
    id,
    isPrefix: rawAffix.ModGenerationTypeID === '1',
    tags,
    dropChance,
    level: Number(rawAffix.Level),
    currency: stripHtmlTags(rawAffix.Name),
    mod_no: rawAffix.mod_no.map(stripHtmlTags),
  }
}

function createLiquidAffix(rawAffix: RawLiquidAffix, type: AffixType, dropChance: number): Affix {
  const tags = rawAffix.fossil_no.map(stripHtmlTags)

  const family = rawAffix.ModFamilyList?.[0] ?? rawAffix.Name

  const id = `${type}-${family}-${tags.join('-')}-${rawAffix.ModGenerationTypeID}`

  return {
    type,
    name: stripHtmlTags(rawAffix.str),
    id,
    isPrefix: rawAffix.ModGenerationTypeID === '1',
    tags,
    dropChance,
    level: Number(rawAffix.reqlvl),
    currency: stripHtmlTags(rawAffix.Name),
    mod_no: rawAffix.mod_no.map(stripHtmlTags),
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

transformAllRawDataFiles()
  .then(() => console.log('done'))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
