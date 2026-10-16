import { promises as fs } from 'fs'
import path from 'path'

const dataPath = path.join(process.cwd(), 'data', 'content-map.json')

export const contentMapRepository = {
  async read() {
    const content = await fs.readFile(dataPath, 'utf-8')
    return JSON.parse(content)
  },

  async write(body: unknown) {
    await fs.writeFile(dataPath, JSON.stringify(body, null, 2), 'utf-8')
  },
}
