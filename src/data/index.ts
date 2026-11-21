import { readdir } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import jsonfile from 'jsonfile'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const rawDataDir = resolve(__dirname, 'raw')
const dataDir = resolve(__dirname, 'done')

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

type RawDataFile = {
  normal: RawNormalAffix[]
  desecrated: RawDesecratedAffix[]
}

export type Affix = {
  name: string
  isPrefix: boolean
  id: string
  tags: string[]
  dropChance: number
  level: number
}

export type DataFile = {
  normal: Affix[]
  desecrated: Affix[]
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

      const fileContent: DataFile = {
        normal: rawDataFile.normal.map(createNormalAffix),
        desecrated: rawDataFile.desecrated.map(createNormalAffix),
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
function createNormalAffix(rawAffix: RawNormalAffix | RawDesecratedAffix): Affix {
  const tags = rawAffix.mod_no.map((rawTag) => stripHtmlTags(rawTag))

  const category = 'type' in rawAffix && rawAffix.type ? rawAffix.type : 'normal'

  const family = rawAffix.ModFamilyList?.[0] ?? rawAffix.Name

  const id = `${category}-${family}-${tags.join('-')}`

  return {
    name: stripHtmlTags(rawAffix.str),
    id,
    isPrefix: rawAffix.ModGenerationTypeID === '1',
    tags,
    dropChance: Number(rawAffix.DropChance),
    level: Number(rawAffix.Level),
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
